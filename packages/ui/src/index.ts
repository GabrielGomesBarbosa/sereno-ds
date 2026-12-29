// Sereno Design System - public component surface. See the /design-system
// showcase for the live catalog, or the barrel smoke test for the full list.
// Icons are passed in as props (lucide-react), never imported here; theming is
// 100% CSS custom properties.

// core
export { Typography, type TypographyProps, type TypographyVariant, type TypographyColor } from './core/Typography';
export { Button, type ButtonProps } from './core/Button';
export { IconButton, type IconButtonProps } from './core/IconButton';
export { Badge, type BadgeProps } from './core/Badge';
export { StatusDot, type StatusDotProps, type StatusDotTone, type StatusDotSize } from './core/StatusDot';
export { Divider, type DividerProps } from './core/Divider';
export { Card, type CardProps } from './core/Card';
export { Collapsible, type CollapsibleProps, type CollapsibleTriggerProps, type CollapsibleContentProps } from './core/Collapsible';
export { Accordion, type AccordionProps, type AccordionBaseProps, type AccordionItemProps, type AccordionVariant, type AccordionSize } from './core/Accordion';
export { ActionCard, type ActionCardProps, type ActionCardVariant } from './core/ActionCard';
export { StatCard, type StatCardProps, type StatCardTone } from './core/StatCard';
export { Avatar, type AvatarProps } from './core/Avatar';
export { Brand, type BrandProps } from './core/Brand';
export { Menu, type MenuProps, type MenuItem, type MenuEntry, type MenuSeparator, type MenuHeading } from './core/Menu';
export {
  Table,
  type TableProps,
  type TableRowProps,
  type HeaderCellProps,
  type CellProps,
  type TableSort,
  type SortDirection,
} from './core/Table';

// forms
export { Input, type InputProps } from './forms/Input';
export { Textarea, type TextareaProps } from './forms/Textarea';
export { Select, type SelectProps, type SelectOption } from './forms/Select';
export { Autocomplete, type AutocompleteProps, type AutocompleteOption, type AutocompleteLabels } from './forms/Autocomplete';
export { Checkbox, type CheckboxProps } from './forms/Checkbox';
export { Radio, type RadioProps } from './forms/Radio';
export { Switch, type SwitchProps } from './forms/Switch';
export {
  DateTimePicker,
  type DateTimePickerProps,
  type TimeSlot,
  type CalendarDayContext,
  type CalendarDayDot,
  type CalendarDayDots,
  type CalendarDotTone,
} from './forms/DateTimePicker';
export { CalendarLegend, type CalendarLegendProps, type CalendarLegendItem } from './forms/CalendarLegend';
export { DateStrip, type DateStripProps, type DateAvailability } from './forms/DateStrip';
export { DatePicker, type DatePickerProps, type DatePickerHandle } from './forms/DatePicker';
export { DateRangePicker, type DateRangePickerProps, type DateRangePickerHandle, type DateRange } from './forms/DateRangePicker';
export { ColorPicker, type ColorPickerProps, type ColorSwatch } from './forms/ColorPicker';
export { FileUpload, type FileUploadProps } from './forms/FileUpload';
export { AvatarUpload, type AvatarUploadProps } from './forms/AvatarUpload';
export { SearchInput, type SearchInputProps } from './forms/SearchInput';
export { OtpInput, type OtpInputProps } from './forms/OtpInput';

// navigation
export { TopBar, type TopBarProps, type TopBarLeadingProps, type TopBarTitleProps, type TopBarActionsProps } from './navigation/TopBar';
export { Tabs, type TabsProps, type TabsListProps, type TabsTabProps, type TabsPanelProps } from './navigation/Tabs';
export { BottomNav, type BottomNavProps, type BottomNavItemProps } from './navigation/BottomNav';
export {
  SidebarNav,
  type SidebarNavProps,
  type SidebarNavSectionProps,
  type SidebarNavItemProps,
  type SidebarNavSubItemProps,
} from './navigation/SidebarNav';
export { Stepper, type StepperProps, type StepperStepProps } from './navigation/Stepper';
export { Pagination, type PaginationProps, type PaginationLabels } from './navigation/Pagination';

// feedback
export { Alert, type AlertProps } from './feedback/Alert';
export { Toast, type ToastProps } from './feedback/Toast';
export {
  ToastProvider,
  useToast,
  type ToastProviderProps,
  type ToastOptions,
  type ToastApi,
  type ToastContextValue,
  type ToastPosition,
} from './feedback/ToastProvider';
export { Dialog, type DialogProps, type DialogHeaderProps, type DialogBodyProps, type DialogFooterProps } from './feedback/Dialog';
export { Drawer, type DrawerProps, type DrawerHeaderProps, type DrawerBodyProps, type DrawerFooterProps } from './feedback/Drawer';
export { Skeleton, type SkeletonProps } from './feedback/Skeleton';
export { EmptyState, type EmptyStateProps } from './feedback/EmptyState';

// theme - the `data-theme` provider (next-themes) + the light/dark toggle
export { ThemeProvider } from './theme/ThemeProvider';
export { ThemeToggle } from './theme/ThemeToggle';
