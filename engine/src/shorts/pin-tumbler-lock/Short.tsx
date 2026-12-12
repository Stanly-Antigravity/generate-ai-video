import { Audio, staticFile } from 'remotion';
import { Shots } from '../../kit/Shots';
import { END } from './common';
import { part1 } from './parts/part1';
import { part2 } from './parts/part2';
import { part3 } from './parts/part3';
export { END };
export const Short: React.FC = () => <>
  <Shots end={END} shots={[...part1, ...part2, ...part3]} />
  <Audio src={staticFile('pin-tumbler-lock/voice-elevenlabs.mp3')} />
</>;
