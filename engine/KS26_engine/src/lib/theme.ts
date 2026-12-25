import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadGrotesk} from '@remotion/google-fonts/SpaceGrotesk';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

// Hệ thiết kế KS26, dùng chung với slide bài giảng và bài đọc:
// Space Grotesk (tiêu đề) · Inter (chữ) · JetBrains Mono (mã, nhãn) · nền ấm, đỏ thương hiệu #be111c.
const inter = loadInter('normal', {weights: ['400', '500', '600', '700'], subsets: ['latin', 'vietnamese']});
const grotesk = loadGrotesk('normal', {weights: ['500', '600', '700'], subsets: ['latin', 'vietnamese']});
const mono = loadMono('normal', {weights: ['400', '500', '600', '700'], subsets: ['latin', 'vietnamese']});

export const FONT = `${inter.fontFamily}, -apple-system, Arial, sans-serif`;
export const HEAD = `${grotesk.fontFamily}, ${inter.fontFamily}, sans-serif`;
export const MONO = `${mono.fontFamily}, Menlo, monospace`;

export const LOGO = 'https://qldt.rikkei.edu.vn/re-logo.png';

export const C = {
  red: '#be111c',
  redDark: '#90000a',
  redSoft: '#fbe9e8',
  redLine: '#f3c9c6',
  ink: '#171719',
  text: '#4d484c',
  muted: '#706b70',
  line: '#e7dfde',
  bg: '#fffdfc',
  panel: '#f7f4f3',
  card: '#ffffff',
  green: '#19704a',
  greenSoft: '#e8f3ed',
  amber: '#a86500',
  amberSoft: '#fbf3e4',
  sky: '#315b8a',
  skySoft: '#eef3f8',
  codeBg: '#171719',
  codeHead: '#232227',
};

export const SHADOW = '0 18px 50px rgba(35, 21, 20, 0.08)';
export const SHADOW_HOT = '0 22px 54px rgba(73, 19, 18, 0.16)';
