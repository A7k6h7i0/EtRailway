const SkeletonCard = () => (
  <div className="card p-5 animate-pulse">
    <div className="flex items-start justify-between mb-4">
      <div className="h-5 bg-slate-200 rounded w-2/3" />
      <div className="h-5 bg-slate-200 rounded w-16" />
    </div>
    <div className="h-3 bg-slate-100 rounded w-full mb-2" />
    <div className="h-3 bg-slate-100 rounded w-4/5 mb-4" />
    <div className="h-1.5 bg-slate-200 rounded-full mb-4" />
    <div className="flex items-center justify-between">
      <div className="flex -space-x-2">
        <div className="w-7 h-7 rounded-full bg-slate-200" />
        <div className="w-7 h-7 rounded-full bg-slate-200" />
      </div>
      <div className="h-3 bg-slate-100 rounded w-20" />
    </div>
  </div>
);

const SkeletonRow = () => (
  <tr className="animate-pulse">
    <td className="px-4 py-3"><div className="h-4 bg-slate-200 rounded w-32" /></td>
    <td className="px-4 py-3"><div className="h-4 bg-slate-200 rounded w-24" /></td>
    <td className="px-4 py-3"><div className="h-6 bg-slate-200 rounded-full w-16" /></td>
    <td className="px-4 py-3"><div className="h-6 bg-slate-200 rounded-full w-16" /></td>
    <td className="px-4 py-3"><div className="h-4 bg-slate-200 rounded w-20" /></td>
    <td className="px-4 py-3"><div className="h-4 bg-slate-200 rounded w-16" /></td>
  </tr>
);

const SkeletonStat = () => (
  <div className="card p-5 animate-pulse">
    <div className="flex items-center justify-between mb-3">
      <div className="h-4 bg-slate-200 rounded w-24" />
      <div className="w-10 h-10 bg-slate-200 rounded-xl" />
    </div>
    <div className="h-8 bg-slate-200 rounded w-16 mb-1" />
    <div className="h-3 bg-slate-100 rounded w-28" />
  </div>
);

const SkeletonText = ({ lines = 3 }) => (
  <div className="animate-pulse space-y-2">
    {Array.from({ length: lines }).map((_, i) => (
      <div key={i} className={`h-3 bg-slate-200 rounded ${i === lines - 1 ? 'w-3/5' : 'w-full'}`} />
    ))}
  </div>
);

export { SkeletonCard, SkeletonRow, SkeletonStat, SkeletonText };
