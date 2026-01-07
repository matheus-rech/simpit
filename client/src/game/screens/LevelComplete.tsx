import { useState } from 'react';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Button } from '@/components/ui/button';
import { Trophy, Star, Clock, Target, AlertTriangle, ArrowRight, Home, RotateCcw, PlayCircle, Hand, Award, Activity, Zap, Radio } from 'lucide-react';
import { ProcedureReplay } from '../components/ProcedureReplay';

const GRADE_COLORS = {
  'A': 'text-green-400',
  'B': 'text-blue-400',
  'C': 'text-yellow-400',
  'D': 'text-orange-400',
  'F': 'text-red-400'
};

const FELLOWSHIP_COLORS = {
  'fellowship': 'from-yellow-400 to-amber-500',
  'competent': 'from-blue-400 to-cyan-500',
  'needs_review': 'from-orange-400 to-red-500'
};

const FELLOWSHIP_TEXT_COLORS = {
  'fellowship': 'text-yellow-400',
  'competent': 'text-cyan-400',
  'needs_review': 'text-orange-400'
};

export function LevelComplete() {
  const { score, currentLevel, levels, setGameState, startLevel, selectLevel, replayFrames, metricsSummary } = useNeuroSim();
  const level = levels.find(l => l.id === currentLevel);
  const nextLevel = levels.find(l => l.id === currentLevel + 1);
  const [showReplay, setShowReplay] = useState(false);
  const [showDetailedMetrics, setShowDetailedMetrics] = useState(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const completedObjectives = level?.objectives.filter(o => o.completed).length || 0;
  const totalObjectives = level?.objectives.length || 1;
  const scoringResult = score.scoringResult;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="glass-panel p-8 rounded-2xl max-w-2xl w-full animate-fade-in my-4">
        <div className="text-center mb-6">
          <div className={`w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br ${FELLOWSHIP_COLORS[score.fellowshipGrade]} flex items-center justify-center shadow-lg`}>
            <Trophy size={40} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">
            Level Complete!
          </h2>
          <p className="text-slate-400">
            {level?.title}
          </p>
        </div>

        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-4 mb-2">
            <div className={`text-7xl font-bold ${GRADE_COLORS[score.grade]}`}>
              {score.grade}
            </div>
            <div className="text-left">
              <div className={`text-xl font-semibold ${FELLOWSHIP_TEXT_COLORS[score.fellowshipGrade]}`}>
                <Award className="inline mr-2" size={20} />
                {scoringResult?.gradeLabel || 'Evaluated'}
              </div>
              <div className="text-sm text-slate-400 max-w-xs">
                {scoringResult?.gradeDescription}
              </div>
            </div>
          </div>
        </div>

        {scoringResult && (
          <div className="mb-6 p-4 rounded-lg bg-slate-800/50 border border-slate-700">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Zap size={18} className="text-cyan-400" />
                Scoring Breakdown
              </h3>
              <span className={`text-2xl font-bold ${FELLOWSHIP_TEXT_COLORS[score.fellowshipGrade]}`}>
                {Math.round(scoringResult.finalEfficiency)}%
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Base Efficiency:</span>
                <span className="text-white font-medium">{scoringResult.baseEfficiency}</span>
              </div>
              {scoringResult.collisionPenalty > 0 && (
                <div className="flex justify-between text-red-400">
                  <span>Collision Penalty:</span>
                  <span>-{scoringResult.collisionPenalty}</span>
                </div>
              )}
              {scoringResult.fatalPenalty > 0 && (
                <div className="flex justify-between text-red-500">
                  <span>Fatal Collision:</span>
                  <span>-{scoringResult.fatalPenalty}</span>
                </div>
              )}
              {scoringResult.timeBonus > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>Speed Bonus:</span>
                  <span>+{scoringResult.timeBonus}</span>
                </div>
              )}
              {scoringResult.mucosalBonus > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>Mucosal Preservation:</span>
                  <span>+{scoringResult.mucosalBonus}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <Clock size={14} />
              <span>Time</span>
            </div>
            <div className="text-xl font-bold text-white">
              {formatTime(score.timeElapsed)}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <Target size={14} />
              <span>Objectives</span>
            </div>
            <div className="text-xl font-bold text-white">
              {completedObjectives}/{totalObjectives}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <AlertTriangle size={14} />
              <span>Collisions</span>
            </div>
            <div className={`text-xl font-bold ${score.collisions === 0 ? 'text-green-400' : 'text-orange-400'}`}>
              {score.collisions}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <Hand size={14} />
              <span>Steadiness</span>
            </div>
            <div className={`text-xl font-bold ${score.steadiness >= 80 ? 'text-green-400' : score.steadiness >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
              {Math.round(score.steadiness)}%
            </div>
          </div>
        </div>

        {metricsSummary && (
          <div className="mb-6">
            <button
              onClick={() => setShowDetailedMetrics(!showDetailedMetrics)}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-800/30 border border-slate-700 hover:bg-slate-700/50 transition-colors"
            >
              <span className="flex items-center gap-2 text-slate-300">
                <Activity size={16} className="text-cyan-400" />
                Advanced Telemetry (MWCS Metrics)
              </span>
              <span className="text-slate-400 text-sm">
                {showDetailedMetrics ? '▲ Hide' : '▼ Show'}
              </span>
            </button>
            
            {showDetailedMetrics && (
              <div className="mt-3 p-4 rounded-lg bg-slate-900/50 border border-cyan-900/30 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-2 rounded bg-slate-800/50">
                    <div className="text-xs text-slate-400 flex items-center gap-1">
                      <AlertTriangle size={12} className="text-red-400" />
                      Time Near ICA
                    </div>
                    <div className={`text-lg font-bold ${metricsSummary.timeNearICA > 5 ? 'text-red-400' : metricsSummary.timeNearICA > 2 ? 'text-yellow-400' : 'text-green-400'}`}>
                      {metricsSummary.timeNearICA.toFixed(1)}s
                    </div>
                    <div className="text-xs text-slate-500">
                      {metricsSummary.timeNearICA > 5 ? 'High risk exposure' : metricsSummary.timeNearICA > 2 ? 'Moderate exposure' : 'Safe distance maintained'}
                    </div>
                  </div>
                  
                  <div className="p-2 rounded bg-slate-800/50">
                    <div className="text-xs text-slate-400 flex items-center gap-1">
                      <Zap size={12} className="text-yellow-400" />
                      Wall Stress Integral
                    </div>
                    <div className={`text-lg font-bold ${metricsSummary.wallStressIntegral > 2 ? 'text-red-400' : metricsSummary.wallStressIntegral > 1 ? 'text-yellow-400' : 'text-green-400'}`}>
                      {metricsSummary.wallStressIntegral.toFixed(2)}
                    </div>
                    <div className="text-xs text-slate-500">
                      {metricsSummary.wallStressIntegral > 2 ? 'Excessive tissue stress' : 'Gentle manipulation'}
                    </div>
                  </div>
                  
                  <div className="p-2 rounded bg-slate-800/50">
                    <div className="text-xs text-slate-400 flex items-center gap-1">
                      <Radio size={12} className="text-cyan-400" />
                      Doppler Usage
                    </div>
                    <div className={`text-lg font-bold ${metricsSummary.dopplerUsed ? 'text-green-400' : 'text-yellow-400'}`}>
                      {metricsSummary.dopplerUsed ? 'Yes' : 'No'}
                    </div>
                    <div className="text-xs text-slate-500">
                      {metricsSummary.dopplerUsed ? 'Protocol followed' : 'Consider using before ICA approach'}
                    </div>
                  </div>
                  
                  <div className="p-2 rounded bg-slate-800/50">
                    <div className="text-xs text-slate-400 flex items-center gap-1">
                      <Activity size={12} className="text-red-400" />
                      Bleeding Control
                    </div>
                    <div className={`text-lg font-bold ${metricsSummary.bleedingControlLatency === null ? 'text-green-400' : metricsSummary.bleedingControlLatency > 10 ? 'text-red-400' : 'text-yellow-400'}`}>
                      {metricsSummary.bleedingControlLatency !== null ? `${metricsSummary.bleedingControlLatency.toFixed(1)}s` : 'N/A'}
                    </div>
                    <div className="text-xs text-slate-500">
                      {metricsSummary.bleedingControlLatency === null ? 'No bleeding events' : metricsSummary.bleedingControlLatency > 10 ? 'Delayed response' : 'Adequate response'}
                    </div>
                  </div>
                </div>
                
                <div className="text-xs text-slate-500 text-center pt-2 border-t border-slate-700">
                  MWCS: Medial Wall Cavernous Sinus telemetry metrics for fellowship evaluation
                </div>
              </div>
            )}
          </div>
        )}

        <div className="space-y-3">
          {nextLevel && nextLevel.unlocked && (
            <Button
              onClick={() => selectLevel(nextLevel.id)}
              className="w-full h-12 text-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg shadow-cyan-500/30"
            >
              <ArrowRight className="mr-2" size={20} />
              Next Level: {nextLevel.title}
            </Button>
          )}

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={startLevel}
              className="flex-1 h-11 border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <RotateCcw className="mr-2" size={18} />
              Retry
            </Button>

            {replayFrames.length > 0 && (
              <Button
                variant="outline"
                onClick={() => setShowReplay(true)}
                className="flex-1 h-11 border-cyan-600 text-cyan-300 hover:bg-cyan-800/30 hover:text-white"
              >
                <PlayCircle className="mr-2" size={18} />
                Review
              </Button>
            )}
          </div>

          <Button
            variant="ghost"
            onClick={() => setGameState('menu')}
            className="w-full h-11 text-slate-400 hover:text-white hover:bg-slate-800/50"
          >
            <Home className="mr-2" size={18} />
            Back to Menu
          </Button>
        </div>
      </div>
      
      {showReplay && <ProcedureReplay onClose={() => setShowReplay(false)} />}
    </div>
  );
}
