import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Heart, Activity, Droplets, Wind } from 'lucide-react';

interface VitalIndicatorProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  status: 'normal' | 'warning' | 'critical';
}

function VitalIndicator({ icon, label, value, status }: VitalIndicatorProps) {
  const statusColors = {
    normal: 'text-green-400 border-green-400/30',
    warning: 'text-yellow-400 border-yellow-400/30',
    critical: 'text-red-400 border-red-400/30 animate-pulse'
  };

  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg border ${statusColors[status]} bg-slate-800/50`}>
      <div className={statusColors[status]}>
        {icon}
      </div>
      <div>
        <div className="text-xs text-slate-400 uppercase">{label}</div>
        <div className={`text-lg font-bold ${statusColors[status].split(' ')[0]}`}>{value}</div>
      </div>
    </div>
  );
}

export function VitalsMonitor() {
  const vitals = useNeuroSim((state) => state.vitals);

  const getHeartRateStatus = (hr: number): 'normal' | 'warning' | 'critical' => {
    if (hr > 140) return 'critical';
    if (hr > 100) return 'warning';
    return 'normal';
  };

  const getBPStatus = (systolic: number): 'normal' | 'warning' | 'critical' => {
    if (systolic < 80 || systolic > 180) return 'critical';
    if (systolic < 90 || systolic > 150) return 'warning';
    return 'normal';
  };

  const getBloodLossStatus = (loss: number): 'normal' | 'warning' | 'critical' => {
    if (loss > 300) return 'critical';
    if (loss > 100) return 'warning';
    return 'normal';
  };

  const getSpO2Status = (spo2: number): 'normal' | 'warning' | 'critical' => {
    if (spo2 < 85) return 'critical';
    if (spo2 < 92) return 'warning';
    return 'normal';
  };

  return (
    <div className="glass-panel p-4 rounded-xl">
      <h3 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wider">
        Patient Vitals
      </h3>
      <div className="grid grid-cols-2 gap-3">
        <VitalIndicator
          icon={<Heart size={20} />}
          label="Heart Rate"
          value={`${vitals.heartRate} BPM`}
          status={getHeartRateStatus(vitals.heartRate)}
        />
        <VitalIndicator
          icon={<Activity size={20} />}
          label="Blood Pressure"
          value={`${vitals.systolicBP}/${vitals.diastolicBP}`}
          status={getBPStatus(vitals.systolicBP)}
        />
        <VitalIndicator
          icon={<Droplets size={20} />}
          label="Est. Blood Loss"
          value={`${vitals.bloodLoss} mL`}
          status={getBloodLossStatus(vitals.bloodLoss)}
        />
        <VitalIndicator
          icon={<Wind size={20} />}
          label="SpO2"
          value={`${vitals.spO2}%`}
          status={getSpO2Status(vitals.spO2)}
        />
      </div>
    </div>
  );
}
