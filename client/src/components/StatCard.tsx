interface Props {
  label: string;
  value: number | string;
  icon: string;
  color: string;
}

export function StatCard({ label, value, icon, color }: Props) {
  return (
    <div className={`rounded-2xl p-5 flex items-center gap-4 shadow-sm border border-white/60 bg-white`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}
