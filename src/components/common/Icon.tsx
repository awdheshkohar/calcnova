import {
  Atom, Award, BarChart3, Beaker, Binary, Box, BrickWall, Briefcase, Cake, Calculator, CalendarDays, CalendarPlus,
  Check, ChevronRight, Clock, Code, Command, Copy, Download, FileCode2, FileText, Fingerprint, Flame, FlaskConical,
  FunctionSquare, Gauge, GraduationCap, Grid3x3, HardDrive, Hash, Heart, HeartPulse, History, Home, IndianRupee,
  Info, KeyRound, Landmark, Link as LinkIcon, Menu, Moon, Paintbrush, Palette, Percent, PiggyBank, Printer, Receipt,
  Ruler, Search, Share2, Shapes, Sigma, Sparkles, Square, Star, Sun, Tag, Thermometer, Timer, Trash2, TrendingUp,
  UserCheck, Wallet, Weight, X, Zap, type LucideIcon,
} from 'lucide-react'

const icons: Record<string, LucideIcon> = {
  Atom, Award, BarChart3, Beaker, Binary, Box, BrickWall, Briefcase, Cake, Calculator, CalendarDays, CalendarPlus,
  Check, ChevronRight, Clock, Code, Command, Copy, Download, FileCode2, FileText, Fingerprint, Flame, FlaskConical,
  FunctionSquare, Gauge, GraduationCap, Grid3x3, HardDrive, Hash, Heart, HeartPulse, History, Home, IndianRupee,
  Info, KeyRound, Landmark, Link: LinkIcon, Menu, Moon, Paintbrush, Palette, Percent, PiggyBank, Printer, Receipt,
  Ruler, Search, Share2, Shapes, Sigma, Sparkles, Square, Star, Sun, Tag, Thermometer, Timer, Trash2, TrendingUp,
  UserCheck, Wallet, Weight, X, Zap,
}

export function Icon({ name, className = 'h-5 w-5', strokeWidth = 1.75 }: { name: string; className?: string; strokeWidth?: number }) {
  const Cmp = icons[name] ?? Calculator
  return <Cmp className={className} strokeWidth={strokeWidth} aria-hidden="true" />
}

export const iconNames = Object.keys(icons)
