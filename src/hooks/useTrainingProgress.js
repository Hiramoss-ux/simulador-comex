import { useCallback, useState } from 'react';
import { loadTrainingProgress, saveTrainingProgress } from '../services/trainingProgress';

export default function useTrainingProgress() {
  const [progress, setProgressState] = useState(loadTrainingProgress);

  const setProgress = useCallback((nextProgress) => {
    setProgressState((current) => {
      const draft = typeof nextProgress === 'function' ? nextProgress(current) : nextProgress;
      return saveTrainingProgress(draft);
    });
  }, []);

  return { progress, setProgress };
}
