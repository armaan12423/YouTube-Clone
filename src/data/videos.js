
import {
  categories,
  fetchCategoryVideos,
  fetchAllVideos,
} from "../utils/fetchFromAPI";

export { categories, fetchCategoryVideos, fetchAllVideos };

// Existing components agar demoVideos import karte hain,
// toh ye export unke saath compatibility rakhne ke liye hai.
export const demoVideos = [];
