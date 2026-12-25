import React from 'react';
import {Composition} from 'remotion';
import {TestScene} from './TestScene';
import {FPS, Lesson, calcLesson} from './lib/Lesson';

// "Lesson" dựng lesson đang nạp trong src/current (do scripts/make_video.py chép vào).
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Test" component={TestScene} durationInFrames={90} fps={30} width={1920} height={1080} />
    <Composition id="Lesson" component={Lesson} durationInFrames={300} fps={FPS} width={1920} height={1080} defaultProps={{timeline: {}}} calculateMetadata={calcLesson} />
  </>
);
