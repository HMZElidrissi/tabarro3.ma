import type { Tweet } from 'react-tweet/api';
import data from './tweets.json';

/**
 * Public posts about tabarro3, saved in react-tweet's own data shape so the
 * original card renders them unchanged. They are stored because X's tweet
 * endpoint now refuses server requests, so the home page cannot fetch them.
 *
 * To add a post, append an entry to tweets.json. Each needs: id_str, text,
 * display_text_range, entities (urls, user_mentions, hashtags, symbols),
 * user (name, screen_name, profile_image_url_https) and, if it has pictures,
 * photos.
 */
export const savedTweets = data as unknown as Tweet[];
