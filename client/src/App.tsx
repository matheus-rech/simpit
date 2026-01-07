import { useEffect } from 'react';
import { useNeuroSim, GameState } from '@/lib/stores/useNeuroSim';
import { Menu } from '@/game/screens/Menu';
import { LevelSelector } from '@/game/screens/LevelSelector';
import { CalibrationWizard } from '@/game/screens/CalibrationWizard';
import { LevelBriefing } from '@/game/screens/LevelBriefing';
import { GameScreen } from '@/game/screens/GameScreen';
import { LevelComplete } from '@/game/screens/LevelComplete';
import { GameOver } from '@/game/screens/GameOver';
import { TutorialScreen } from '@/game/screens/TutorialScreen';
import { AnatomyLearningScreen } from '@/game/screens/AnatomyLearningScreen';
import { audioService } from '@/services/audioService';
import '@fontsource/inter';
import './neuro-styles.css';

function App() {
  const gameState = useNeuroSim((state) => state.gameState);

  useEffect(() => {
    audioService.preload().then(() => {
      console.log('Audio preloaded');
    });
  }, []);

  const renderScreen = () => {
    switch (gameState) {
      case 'menu':
        return <Menu />;
      case 'tutorial':
        return <TutorialScreen />;
      case 'calibrating':
        return <CalibrationWizard />;
      case 'level_briefing':
        return <LevelBriefing />;
      case 'playing':
      case 'paused':
        return <GameScreen />;
      case 'level_complete':
        return (
          <>
            <GameScreen />
            <LevelComplete />
          </>
        );
      case 'game_over':
        return (
          <>
            <GameScreen />
            <GameOver />
          </>
        );
      case 'anatomy_learning':
        return <AnatomyLearningScreen />;
      default:
        return <Menu />;
    }
  };

  return (
    <div className="app-container">
      {renderScreen()}
    </div>
  );
}

export default App;
