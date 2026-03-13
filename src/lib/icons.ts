import {
  Building2, CreditCard, PiggyBank, Wallet, Landmark, Banknote,
  Utensils, Car, Home, Gamepad2, HeartPulse, GraduationCap,
  Briefcase, Laptop, TrendingUp, CircleDot, ShoppingCart, Plane,
  Gift, Coffee, Shirt, Smartphone, Zap, Droplets, Wifi, Music,
  Film, Book, Dumbbell, Stethoscope, Baby, Dog, Scissors, Wrench,
  Package, Shield, Percent, Receipt, DollarSign, Euro, Bitcoin,
  Target, Trophy, Star, Heart, Gem, Crown, Rocket, Sparkles,
  type LucideIcon
} from 'lucide-react';

export const accountIcons: { name: string; icon: LucideIcon }[] = [
  { name: 'building-2', icon: Building2 },
  { name: 'credit-card', icon: CreditCard },
  { name: 'piggy-bank', icon: PiggyBank },
  { name: 'wallet', icon: Wallet },
  { name: 'landmark', icon: Landmark },
  { name: 'banknote', icon: Banknote },
];

export const categoryIcons: { name: string; icon: LucideIcon }[] = [
  { name: 'utensils', icon: Utensils },
  { name: 'car', icon: Car },
  { name: 'home', icon: Home },
  { name: 'gamepad-2', icon: Gamepad2 },
  { name: 'heart-pulse', icon: HeartPulse },
  { name: 'graduation-cap', icon: GraduationCap },
  { name: 'briefcase', icon: Briefcase },
  { name: 'laptop', icon: Laptop },
  { name: 'trending-up', icon: TrendingUp },
  { name: 'shopping-cart', icon: ShoppingCart },
  { name: 'plane', icon: Plane },
  { name: 'gift', icon: Gift },
  { name: 'coffee', icon: Coffee },
  { name: 'shirt', icon: Shirt },
  { name: 'smartphone', icon: Smartphone },
  { name: 'zap', icon: Zap },
  { name: 'droplets', icon: Droplets },
  { name: 'wifi', icon: Wifi },
  { name: 'music', icon: Music },
  { name: 'film', icon: Film },
  { name: 'book', icon: Book },
  { name: 'dumbbell', icon: Dumbbell },
  { name: 'stethoscope', icon: Stethoscope },
  { name: 'baby', icon: Baby },
  { name: 'dog', icon: Dog },
  { name: 'scissors', icon: Scissors },
  { name: 'wrench', icon: Wrench },
  { name: 'package', icon: Package },
  { name: 'shield', icon: Shield },
  { name: 'percent', icon: Percent },
  { name: 'receipt', icon: Receipt },
  { name: 'dollar-sign', icon: DollarSign },
  { name: 'euro', icon: Euro },
  { name: 'bitcoin', icon: Bitcoin },
];

export const goalIcons: { name: string; icon: LucideIcon }[] = [
  { name: 'target', icon: Target },
  { name: 'shield', icon: Shield },
  { name: 'plane', icon: Plane },
  { name: 'laptop', icon: Laptop },
  { name: 'car', icon: Car },
  { name: 'home', icon: Home },
  { name: 'piggy-bank', icon: PiggyBank },
  { name: 'trophy', icon: Trophy },
  { name: 'star', icon: Star },
  { name: 'heart', icon: Heart },
  { name: 'gem', icon: Gem },
  { name: 'crown', icon: Crown },
  { name: 'rocket', icon: Rocket },
  { name: 'sparkles', icon: Sparkles },
  { name: 'gift', icon: Gift },
  { name: 'graduation-cap', icon: GraduationCap },
  { name: 'dumbbell', icon: Dumbbell },
  { name: 'briefcase', icon: Briefcase },
];

export const presetColors = [
  '#0466FF', '#8B5CF6', '#22C55E', '#EF4444', '#F59E0B',
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1',
  '#14B8A6', '#A855F7', '#3B82F6', '#10B981', '#F43F5E',
];

export function getIconComponent(iconName: string): LucideIcon {
  const allIcons = [...accountIcons, ...categoryIcons, ...goalIcons];
  const found = allIcons.find(i => i.name === iconName);
  return found?.icon || CircleDot;
}
