"use client";
import dynamic from 'next/dynamic';

const LearningBrowser = dynamic(() => import('./learning-browser'));
const InteractiveLab = dynamic(() => import('./interactive-labs'));
const ProjectTracker = dynamic(() => import('./project-tracker'));

// Keep optional tools out of unrelated routes while retaining their server-rendered content.
export default function LearningWidget({ view, ...props }) {
  if (view === 'lab') return <InteractiveLab {...props}/>;
  if (view === 'project') return <ProjectTracker {...props}/>;
  return <LearningBrowser {...props}/>;
}
