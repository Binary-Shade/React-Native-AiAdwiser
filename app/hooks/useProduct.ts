// eslint-disable-next-line import/no-unresolved
import { GEMINI_API_KEY, GEMINI_API_URL } from '@env';
import { useState } from 'react';
import {
  APIError,
  APIRecommendationsResponse,
  ParseError,
  Product,
  ProductRecommendation,
  UseProductReturn,
  ValidationError
} from '../types/product';

// Gemini API Response Types
interface GeminiCandidate {
  content: {
    parts: {
      text: string;
    }[];
  };
  finishReason?: string;
}

interface GeminiAPIResponse {
  candidates: GeminiCandidate[];
  usageMetadata?: {
    promptTokenCount: number;
    candidatesTokenCount: number;
    totalTokenCount: number;
  };
}

const useProduct = (): UseProductReturn => {
  const [recommendations, setRecommendations] = useState<ProductRecommendation[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Pre-filter products to improve relevance
  const preFilterProducts = (userQuery: string, products: Product[]): Product[] => {
    const queryWords = userQuery.toLowerCase().split(' ').filter(word => word.length > 2);
    
    const scoredProducts = products.map(product => {
      const searchText = `${product.brand} ${product.product_name} ${product.description} ${product.category}`.toLowerCase();
      const score = queryWords.reduce((acc, word) => {
        if (searchText.includes(word)) {
          // Give higher score for matches in name and brand
          if (product.product_name.toLowerCase().includes(word) || product.brand.toLowerCase().includes(word)) {
            return acc + 3;
          }
          return acc + 1;
        }
        return acc;
      }, 0);
      
      return { product, score };
    });

    return scoredProducts
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 15) // Limit to top 15 most relevant products
      .map(item => item.product);
  };

  // Simplified and more effective prompt builder
  const buildPrompt = (userQuery: string, productCatalog: Product[]): string => {
    return `You are a product recommendation expert. Based on the user's request: "${userQuery}"

Analyze these products and recommend the TOP 3 that best match their needs:

${JSON.stringify(productCatalog, null, 2)}

CRITICAL: Respond with ONLY valid JSON in this exact format (no additional text before or after):

{
  "recommendations": [
    {
      "brand": "exact brand from catalog",
      "product_name": "exact product_name from catalog",
      "price": actual_price_number,
      "category": "exact category from catalog", 
      "description": "exact description from catalog",
      "matchScore": 85,
      "explanation": "Clear explanation of why this product matches their needs",
      "keyFeatures": ["key feature 1", "key feature 2", "key feature 3"],
      "valueAssessment": "Analysis of value for money",
      "whyRecommended": "Specific reasons this solves their problem"
    }
  ]
}

Rules:
- Only use products from the provided catalog
- Include 1-3 recommendations (quality over quantity)
- Match score should be 60-100 based on relevance
- Focus on products that genuinely solve the user's needs
- Return ONLY the JSON object, no other text`;
  };

  // Fallback prompt for retry attempts
  const buildSimplePrompt = (userQuery: string, productCatalog: Product[]): string => {
    return `User wants: ${userQuery}

Pick best 2 products from: ${JSON.stringify(productCatalog.slice(0, 8), null, 2)}

Return only this JSON (no other text):
{"recommendations": [{"brand":"", "product_name":"", "price":0, "category":"", "description":"", "matchScore":75, "explanation":"matches user needs", "keyFeatures":["feature1"], "valueAssessment":"good value", "whyRecommended":"solves their problem"}]}`;
  };

  // Type guard functions
  const isError = (error: unknown): error is Error => {
    return error instanceof Error;
  };

  const isValidRecommendation = (rec: any): rec is ProductRecommendation => {
    return (
      typeof rec === 'object' &&
      rec !== null &&
      typeof rec.brand === 'string' &&
      typeof rec.product_name === 'string' &&
      typeof rec.price === 'number' &&
      typeof rec.category === 'string' &&
      typeof rec.description === 'string' &&
      typeof rec.matchScore === 'number' &&
      rec.matchScore >= 0 && rec.matchScore <= 100
    );
  };

  const isValidAPIResponse = (data: any): data is APIRecommendationsResponse => {
    return (
      typeof data === 'object' &&
      data !== null &&
      Array.isArray(data.recommendations) &&
      data.recommendations.length > 0 &&
      data.recommendations.every(isValidRecommendation)
    );
  };

  // Enhanced input validation
  const validateInputs = (userQuery: string, productCatalog: Product[]): void => {
    if (!userQuery?.trim()) {
      throw new ValidationError('Please provide a search query', 'userQuery');
    }

    if (userQuery.trim().length < 3) {
      throw new ValidationError('Search query must be at least 3 characters long', 'userQuery');
    }

    if (!productCatalog || productCatalog.length === 0) {
      throw new ValidationError('Product catalog is empty', 'productCatalog');
    }

    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
      throw new ValidationError('Gemini API key is not configured', 'apiKey');
    }
  };

  // Enhanced JSON parsing with multiple fallback strategies
  const parseJSONResponse = (response: string): APIRecommendationsResponse => {
    // Clean the response - remove markdown code blocks if present
    let cleanedResponse = response.trim();
    
    // Remove markdown code blocks
    cleanedResponse = cleanedResponse.replace(/``````\s*/g, '');
    
    try {
      // Strategy 1: Direct parsing
      const parsed = JSON.parse(cleanedResponse);
      if (isValidAPIResponse(parsed)) {
        return parsed;
      }
    } catch (error) {
      console.log('Direct parsing failed, trying extraction...');
    }

    try {
      // Strategy 2: Extract JSON using regex (more flexible)
      const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const extracted = JSON.parse(jsonMatch[0]);
        if (isValidAPIResponse(extracted)) {
          return extracted;
        }
      }
    } catch (error) {
      console.log('Regex extraction failed...');
    }

    try {
      // Strategy 3: Look for recommendations array specifically
      const recommendationsMatch = cleanedResponse.match(/"recommendations"\s*:\s*\[[^\]]*\]/);
      if (recommendationsMatch) {
        const wrappedJson = `{${recommendationsMatch[0]}}`;
        const extracted = JSON.parse(wrappedJson);
        if (isValidAPIResponse(extracted)) {
          return extracted;
        }
      }
    } catch (error) {
      console.log('Recommendations extraction failed...');
    }

    // Strategy 4: Try to fix common JSON issues
    try {
      // Fix trailing commas and other common issues
      let fixedJson = cleanedResponse
        .replace(/,(\s*[}\]])/g, '$1') // Remove trailing commas
        .replace(/([{,]\s*)(\w+):/g, '$1"$2":') // Add quotes to unquoted keys
        .replace(/:\s*'([^']*)'/g, ': "$1"'); // Replace single quotes with double quotes

      const parsed = JSON.parse(fixedJson);
      if (isValidAPIResponse(parsed)) {
        return parsed;
      }
    } catch (error) {
      console.log('JSON fixing failed...');
    }

    throw new ParseError('Unable to parse valid recommendations from AI response', cleanedResponse);
  };

  // Enhanced recommendation processing
  const processRecommendations = (recommendations: ProductRecommendation[]): ProductRecommendation[] => {
    return recommendations
      .filter(isValidRecommendation)
      .map((rec: ProductRecommendation) => ({
        ...rec,
        matchScore: Math.min(100, Math.max(0, rec.matchScore || 75)),
        explanation: rec.explanation?.trim() || 'This product matches your requirements',
        keyFeatures: Array.isArray(rec.keyFeatures) ? rec.keyFeatures.filter(f => f && f.trim()) : ['Quality product'],
        valueAssessment: rec.valueAssessment?.trim() || 'Good value for the features offered',
        whyRecommended: rec.whyRecommended?.trim() || rec.explanation?.trim() || 'Recommended based on your needs'
      }))
      .sort((a, b) => b.matchScore - a.matchScore); // Sort by match score
  };

  // Make API call with retry logic using Gemini
  const makeAPICall = async (prompt: string, isRetry: boolean = false): Promise<string> => {
    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: prompt
            }
          ]
        }
      ],
      generationConfig: {
        temperature: isRetry ? 0.1 : 0.3,
        topK: 40,
        topP: 0.8,
        maxOutputTokens: isRetry ? 1000 : 1500,
        stopSequences: []
      },
      safetySettings: [
        {
          category: "HARM_CATEGORY_HARASSMENT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_HATE_SPEECH",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_DANGEROUS_CONTENT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        }
      ]
    };

    console.log(`Making Gemini API call (${isRetry ? 'retry' : 'initial'})...`);

    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-goog-api-key': GEMINI_API_KEY
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Gemini API Response Error:', errorData);
      throw new APIError(
        `Gemini API request failed: ${response.statusText}`,
        response.status,
        errorData
      );
    }

    const data: GeminiAPIResponse = await response.json();
    console.log('Gemini API Response received:', { 
      candidates: data.candidates?.length, 
      hasContent: !!data.candidates?.[0]?.content?.parts?.[0]?.text 
    });

    if (!data.candidates || data.candidates.length === 0) {
      throw new APIError('No response from Gemini AI model');
    }

    const content = data.candidates[0].content?.parts?.[0]?.text;
    if (!content) {
      throw new APIError('Empty response from Gemini AI model');
    }

    return content;
  };

  // Main function with enhanced error handling and retry logic
  const getRecommendations = async (userQuery: string, productCatalog: Product[]): Promise<void> => {
    setLoading(true);
    setError(null);
    setRecommendations([]);

    try {
      // Validate inputs
      validateInputs(userQuery, productCatalog);

      console.log('User Query:', userQuery);
      console.log('Total Products:', productCatalog.length);

      // Pre-filter products for better relevance
      const relevantProducts = preFilterProducts(userQuery, productCatalog);
      console.log('Filtered to relevant products:', relevantProducts.length);

      if (relevantProducts.length === 0) {
        setError(`No products found matching "${userQuery}". Try different keywords or check the product catalog.`);
        return;
      }

      const prompt = buildPrompt(userQuery, relevantProducts);
      
      try {
        // First attempt with main prompt
        const aiResponse = await makeAPICall(prompt, false);
        console.log('Gemini AI Response Content (first 200 chars):', aiResponse.substring(0, 200));

        const parsedResponse = parseJSONResponse(aiResponse);
        const processedRecommendations = processRecommendations(parsedResponse.recommendations);

        if (processedRecommendations.length > 0) {
          setRecommendations(processedRecommendations);
          console.log('Success! Recommendations:', processedRecommendations.length);
          return;
        }
      } catch (firstAttemptError) {
        console.log('First attempt failed, trying simplified approach...');
        
        // Retry with simpler prompt and fewer products
        try {
          const simplePrompt = buildSimplePrompt(userQuery, relevantProducts.slice(0, 5));
          const retryResponse = await makeAPICall(simplePrompt, true);
          console.log('Retry Response Content (first 200 chars):', retryResponse.substring(0, 200));

          const parsedRetryResponse = parseJSONResponse(retryResponse);
          const processedRetryRecommendations = processRecommendations(parsedRetryResponse.recommendations);

          if (processedRetryRecommendations.length > 0) {
            setRecommendations(processedRetryRecommendations);
            console.log('Retry success! Recommendations:', processedRetryRecommendations.length);
            return;
          }
        } catch (retryError) {
          console.error('Retry also failed:', retryError);
          throw firstAttemptError; // Throw the original error
        }
      }

      // If we get here, both attempts failed
      throw new ParseError('Unable to get valid recommendations from AI');

    } catch (error: unknown) {
      console.error('Error getting recommendations:', error);
      
      let errorMessage = 'Failed to get recommendations. ';
      
      if (error instanceof ValidationError) {
        errorMessage = error.message;
      } else if (error instanceof APIError) {
        if (error.statusCode === 401 || error.statusCode === 403) {
          errorMessage = 'API authentication failed. Please check your Gemini API key.';
        } else if (error.statusCode === 429) {
          errorMessage = 'API rate limit exceeded. Please try again in a moment.';
        } else if (error.statusCode === 400) {
          errorMessage = 'Invalid request to Gemini API. Please try again.';
        } else {
          errorMessage += `Gemini API Error (${error.statusCode}): ${error.message}`;
        }
      } else if (error instanceof ParseError) {
        errorMessage = 'Unable to process AI response. The service may be experiencing issues. Please try again.';
      } else if (isError(error)) {
        if (error.message.includes('fetch') || error.message.includes('Network')) {
          errorMessage = 'Network error. Please check your internet connection and try again.';
        } else {
          errorMessage += error.message;
        }
      } else {
        errorMessage += 'An unexpected error occurred. Please try again.';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Reset function
  const resetRecommendations = (): void => {
    setRecommendations([]);
    setError(null);
    setLoading(false);
  };

  return {
    recommendations,
    loading,
    error,
    getRecommendations,
    resetRecommendations
  };
};

export default useProduct;
