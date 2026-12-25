import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, X } from 'lucide-react';
import {
  EDUCATION_LEVEL_OPTIONS,
  type AccountProjectHistory,
  type AccountUniversity,
  type AccountWorkHistory,
} from '@/lib/accountPersonnel';

export function UniversityHistoryEditor({
  value,
  onChange,
}: {
  value: AccountUniversity[];
  onChange: (next: AccountUniversity[]) => void;
}) {
  const add = () => onChange([...value, { name: '', course: '', level: '', graduate_date: '' }]);
  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));
  const patch = (i: number, key: keyof AccountUniversity, next: string) => {
    const rows = [...value];
    rows[i] = { ...rows[i], [key]: next };
    onChange(rows);
  };
  return (
    <div className="space-y-3">
      <Label>Universities</Label>
      {value.map((entry, i) => (
        <div key={i} className="space-y-2 rounded-md border p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">University {i + 1}</span>
            <Button type="button" size="icon" variant="ghost" className="h-6 w-6 text-destructive" onClick={() => remove(i)}>
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
          <Input value={entry.name} onChange={(e) => patch(i, 'name', e.target.value)} placeholder="University name" />
          <Input value={entry.course} onChange={(e) => patch(i, 'course', e.target.value)} placeholder="Course" />
          <div className="grid grid-cols-2 gap-2">
            <Select value={entry.level || undefined} onValueChange={(v) => patch(i, 'level', v)}>
              <SelectTrigger>
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                {EDUCATION_LEVEL_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input type="date" value={entry.graduate_date} onChange={(e) => patch(i, 'graduate_date', e.target.value)} />
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" className="gap-1" onClick={add}>
        <Plus className="h-3.5 w-3.5" />
        Add university
      </Button>
    </div>
  );
}

export function WorkHistoryEditor({
  value,
  onChange,
}: {
  value: AccountWorkHistory[];
  onChange: (next: AccountWorkHistory[]) => void;
}) {
  const add = () => onChange([...value, { title: '', company: '', overview: '', start_date: '', end_date: '' }]);
  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));
  const patch = (i: number, key: keyof AccountWorkHistory, next: string) => {
    const rows = [...value];
    rows[i] = { ...rows[i], [key]: next };
    onChange(rows);
  };
  return (
    <div className="space-y-3">
      <Label>Working experience</Label>
      {value.map((entry, i) => (
        <div key={i} className="space-y-2 rounded-md border p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Experience {i + 1}</span>
            <Button type="button" size="icon" variant="ghost" className="h-6 w-6 text-destructive" onClick={() => remove(i)}>
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
          <Input value={entry.title} onChange={(e) => patch(i, 'title', e.target.value)} placeholder="Role / title" />
          <Input value={entry.company} onChange={(e) => patch(i, 'company', e.target.value)} placeholder="Company" />
          <div className="grid grid-cols-2 gap-2">
            <Input type="date" value={entry.start_date} onChange={(e) => patch(i, 'start_date', e.target.value)} />
            <Input type="date" value={entry.end_date} onChange={(e) => patch(i, 'end_date', e.target.value)} />
          </div>
          <Textarea value={entry.overview} onChange={(e) => patch(i, 'overview', e.target.value)} rows={2} placeholder="What they did" />
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" className="gap-1" onClick={add}>
        <Plus className="h-3.5 w-3.5" />
        Add experience
      </Button>
    </div>
  );
}

export function ProjectHistoryEditor({
  value,
  onChange,
}: {
  value: AccountProjectHistory[];
  onChange: (next: AccountProjectHistory[]) => void;
}) {
  const add = () => onChange([...value, { name: '', role: '', start_date: '', end_date: '', description: '' }]);
  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));
  const patch = (i: number, key: keyof AccountProjectHistory, next: string) => {
    const rows = [...value];
    rows[i] = { ...rows[i], [key]: next };
    onChange(rows);
  };
  return (
    <div className="space-y-3">
      <Label>Project history on this platform</Label>
      <p className="text-xs text-muted-foreground">Add finished projects for this account after the work is completed.</p>
      {value.map((entry, i) => (
        <div key={i} className="space-y-2 rounded-md border p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Project {i + 1}</span>
            <Button type="button" size="icon" variant="ghost" className="h-6 w-6 text-destructive" onClick={() => remove(i)}>
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
          <Input value={entry.name} onChange={(e) => patch(i, 'name', e.target.value)} placeholder="Project name" />
          <Input value={entry.role} onChange={(e) => patch(i, 'role', e.target.value)} placeholder="Role" />
          <div className="grid grid-cols-2 gap-2">
            <Input type="date" value={entry.start_date} onChange={(e) => patch(i, 'start_date', e.target.value)} />
            <Input type="date" value={entry.end_date} onChange={(e) => patch(i, 'end_date', e.target.value)} />
          </div>
          <Textarea value={entry.description} onChange={(e) => patch(i, 'description', e.target.value)} rows={2} placeholder="Project summary" />
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" className="gap-1" onClick={add}>
        <Plus className="h-3.5 w-3.5" />
        Add project
      </Button>
    </div>
  );
}
