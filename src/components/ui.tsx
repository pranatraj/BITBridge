"use client";
import { ReactNode, useState } from "react";
import { CalendarDays, Inbox, X } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Avatar as Root, AvatarFallback } from "./ui/avatar";
import { Switch } from "./ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";
import { Sheet, SheetContent, SheetTitle } from "./ui/sheet";
import { ScrollArea } from "./ui/scroll-area";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./ui/alert-dialog";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
export { Button, Input, Label };
export { Card } from "./ui/card";
export { Textarea } from "./ui/textarea";
export function Pill({
  children,
  tone = "",
  className,
}: {
  children: ReactNode;
  tone?: string;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-[5px] px-[7px] py-1 text-[10px] font-semibold tracking-wide uppercase whitespace-normal",
        {
          green: "border-teal-200 bg-emerald-50 text-teal-700",
          red: "border-red-200 bg-red-50 text-red-800",
          blue: "border-blue-200 bg-blue-50 text-blue-800",
          indigo: "border-blue-200 bg-blue-50 text-blue-800",
        }[tone] || "bg-(image:--slate) text-white",
        className,
      )}
    >
      {children}
    </Badge>
  );
}
export function Avatar({ name }: { name: string }) {
  return (
    <Root>
      <AvatarFallback className="bg-blue-100 text-blue-900 text-xs font-bold">
        {name
          .split(" ")
          .slice(0, 2)
          .map((n) => n[0])}
      </AvatarFallback>
    </Root>
  );
}
export function Empty({ text }: { text: string }) {
  return (
    <div className="grid justify-items-center gap-3 p-9 text-muted-foreground">
      <Inbox />
      {text}
    </div>
  );
}
export function IconAction({
  title,
  children,
  onClick,
}: {
  title: string;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={title}
          onClick={onClick}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{title}</TooltipContent>
    </Tooltip>
  );
}
export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <Label className="text-xs whitespace-nowrap">
      <Switch checked={checked} onCheckedChange={onChange} />
      {label}
    </Label>
  );
}
export function Pick<T extends string>({
  label,
  value,
  options,
  onChange,
  labels,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
  labels?: Record<string, string>;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as T)}>
      <SelectTrigger aria-label={label} className="max-w-full min-w-0">
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent position="popper" className="max-w-[90vw]">
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {labels?.[o] || o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
export function Sections({
  items,
  value,
  change,
  tourTargets,
}: {
  items: readonly string[];
  value: string;
  change: (v: string) => void;
  tourTargets?: Record<string, string>;
}) {
  return (
    <Tabs value={value} onValueChange={change} className="min-w-0 max-w-full">
      <TabsList variant="line" className="h-auto! min-w-0 max-w-full flex-wrap justify-start gap-0 rounded-none border-b bg-transparent p-0 border-border">
        {items.map((i) => (
          <TabsTrigger
            key={i}
            value={i}
            data-tour={tourTargets?.[i]}
            className="h-11 flex-none rounded-none border-0 border-b-[3px] border-transparent bg-transparent px-2.5 text-[13px] font-semibold text-muted-foreground data-[state=active]:border-b-blue-600 data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none after:hidden md:px-4 md:text-sm"
          >
            {i}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
export function Modal({
  title,
  children,
  onClose,
  drawer = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  drawer?: boolean;
}) {
  const close = (open: boolean) => {
    if (!open) onClose();
  };
  return drawer ? (
    <Sheet open onOpenChange={close}>
      <SheetContent
        aria-describedby={undefined}
        className="w-full sm:max-w-xl gap-0"
      >
        <SheetTitle className="p-5 border-b border-border">{title}</SheetTitle>
        <ScrollArea className="min-h-0 flex-1">
          <div className="p-5 flex min-w-0 flex-col gap-4">{children}</div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  ) : (
    <Dialog open onOpenChange={close}>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[90dvh] overflow-y-auto border-t-4 border-t-primary border-border"
      >
        <DialogTitle>{title}</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  );
}
export function Confirm({
  children,
  title,
  action,
}: {
  children: ReactNode;
  title: string;
  action: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription>
          This change cannot be undone.
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={action}>Confirm</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
export function DateField({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (v: string) => void;
}) {
  const [open, set] = useState(false);
  const date = new Date(value);
  return (
    <div className="flex min-w-0 flex-col items-stretch gap-2 font-medium">
      {label}
      <div className="flex flex-wrap items-center gap-2.5">
        <Popover open={open} onOpenChange={set}>
          <PopoverTrigger asChild>
            <Button type="button" variant="outline">
              <CalendarDays />
              {format(date, "dd MMM yyyy")}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={date}
              defaultMonth={date}
              onSelect={(d) => {
                if (d) {
                  change(format(d, "yyyy-MM-dd") + value.slice(10));
                  set(false);
                }
              }}
            />
          </PopoverContent>
        </Popover>
        <Input
          type="time"
          aria-label={label + " time"}
          className="w-auto"
          value={value.slice(11, 16)}
          onChange={(e) => {
            if (e.target.value) change(value.slice(0, 11) + e.target.value);
          }}
        />
      </div>
    </div>
  );
}
export function Tags({
  values,
  change,
}: {
  values: string[];
  change: (list: string[]) => void;
}) {
  const [text, set] = useState("");
  function add() {
    change([
      ...new Set([
        ...values,
        ...text
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
      ]),
    ]);
    set("");
  }
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex gap-2">
        <Input
          placeholder="Add skills or tags"
          value={text}
          onKeyDown={(e) => {
            if (["Enter", ","].includes(e.key)) {
              e.preventDefault();
              add();
            }
          }}
          onChange={(e) => set(e.target.value)}
        />
        <Button type="button" variant="outline" onClick={add}>
          Add
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        {values.map((t) => (
          <Button
            type="button"
            key={t}
            size="sm"
            variant="secondary"
            onClick={() => change(values.filter((x) => x !== t))}
          >
            {t}
            <X />
          </Button>
        ))}
      </div>
    </div>
  );
}
