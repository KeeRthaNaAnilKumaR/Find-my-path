// This service provides images for destinations using Pexels API

const PEXELS_API_KEY = 'UpouhF0NnoZg1CnJobD0XLTDqenCLPVLSVo8TjLyPzsbZPIyDCP5ELeY';
const PEXELS_API_URL = 'https://api.pexels.com/v1/search';

export const getDestinationImage = async (searchTerm: string): Promise<string> => {
  try {
    const response = await fetch(
      `${PEXELS_API_URL}?query=${encodeURIComponent(searchTerm)}&per_page=1`,
      {
        headers: {
          Authorization: PEXELS_API_KEY,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch image');
    }

    const data = await response.json();
    
    if (data.photos && data.photos.length > 0) {
      return data.photos[0].src.large;
    }

    // Fallback to a placeholder if no images are found
    return `https://placehold.co/800x600/000000/FFFFFF?text=${encodeURIComponent(searchTerm)}`;
  } catch (error) {
    console.error('Error fetching image from Pexels:', error);
    // Fallback to a placeholder on error
    return `https://placehold.co/800x600/000000/FFFFFF?text=${encodeURIComponent(searchTerm)}`;
  }
}; 