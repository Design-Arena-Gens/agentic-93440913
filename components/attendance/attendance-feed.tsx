import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

export type AttendanceFeedItem = {
  id: string;
  punchTime: string;
  attendanceType: 'CHECK_IN' | 'CHECK_OUT' | 'BREAK_START' | 'BREAK_END';
  verifiedBy: 'FINGERPRINT' | 'PIN' | 'RFID' | 'FACE' | 'UNKNOWN';
  employee: {
    name: string;
    empId: string;
  };
  device: {
    name: string;
    location?: string | null;
  };
};

export function AttendanceFeed({ items }: { items: AttendanceFeedItem[] }) {
  return (
    <Card
      header={
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">Realtime Event Stream</p>
          <h2 className="text-lg font-semibold text-white">Attendance Timeline</h2>
        </div>
      }
    >
      <div className="space-y-5">
        {items.map((item) => (
          <div key={item.id} className="flex items-start gap-4">
            <div className="relative mt-2 flex h-3 w-3 flex-shrink-0 items-center justify-center">
              <span className="absolute inline-flex h-3 w-3 rounded-full bg-brand-500" />
            </div>
            <div className="flex-1 rounded-2xl border border-white/5 bg-slate-900/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-white">{item.employee.name}</h3>
                  <p className="text-xs uppercase tracking-wide text-slate-400">{item.employee.empId}</p>
                </div>
                <div className="flex gap-2">
                  <Badge variant="blue">{format(new Date(item.punchTime), 'hh:mm a')}</Badge>
                  <Badge variant="green">{item.attendanceType.replaceAll('_', ' ')}</Badge>
                  <Badge variant="yellow">{item.verifiedBy}</Badge>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-300">
                Captured on <span className="font-semibold text-slate-200">{item.device.name}</span>
                {item.device.location ? <span className="text-slate-500"> · {item.device.location}</span> : null}
              </p>
            </div>
          </div>
        ))}
        {items.length === 0 ? <p className="text-sm text-slate-400">No attendance yet today.</p> : null}
      </div>
    </Card>
  );
}
