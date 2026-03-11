import { API_BASE_URL } from '../constants/api';

/**
 * Fetch videos from the ProGameplay Dota 2 YouTube channel.
 * @param {Object} params
 * @param {string} [params.q] - Optional search query (hero, text)
 * @param {string} [params.role] - Filter by role: only videos with carry/mid/offlane/support in title
 * @param {number} [params.maxResults=6] - Max videos to return (1–6)
 * @returns {Promise<{ videos: Array<...>, channel_handle: string }>}
 */
export const getChannelVideos = async ({ q, role, maxResults = 6 } = {}) => {
  const url = new URL(`${API_BASE_URL}/api/youtube/videos`);
  if (q != null && String(q).trim()) url.searchParams.set('q', q.trim());
  if (role != null && String(role).trim()) url.searchParams.set('role', role.trim().toLowerCase());
  if (maxResults != null) url.searchParams.set('max_results', Math.min(6, Math.max(1, maxResults)));

  const response = await fetch(url.toString());

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.detail || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};
