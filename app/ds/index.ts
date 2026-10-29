/* POD Design System — public surface.
   Always import from "~/ds", never from a component file directly. */

// core
export { Icon } from "./components/core/Icon";
export type { IconProps } from "./components/core/Icon";
export { Button } from "./components/core/Button";
export type { ButtonProps, ButtonSize, ButtonVariant } from "./components/core/Button";
export { IconButton } from "./components/core/IconButton";
export type { IconButtonProps, IconButtonVariant } from "./components/core/IconButton";
export { Badge } from "./components/core/Badge";
export type { BadgeProps, BadgeTone } from "./components/core/Badge";
export { Tag } from "./components/core/Tag";
export type { TagProps } from "./components/core/Tag";
export { Card } from "./components/core/Card";
export type { CardProps, CardVariant } from "./components/core/Card";
export { Wordmark } from "./components/core/Wordmark";
export type { WordmarkProps } from "./components/core/Wordmark";

// forms
export { Input } from "./components/forms/Input";
export type { InputProps } from "./components/forms/Input";
export { Textarea } from "./components/forms/Textarea";
export type { TextareaProps } from "./components/forms/Textarea";
export { Select } from "./components/forms/Select";
export type { SelectProps } from "./components/forms/Select";
export { Checkbox } from "./components/forms/Checkbox";
export type { CheckboxProps } from "./components/forms/Checkbox";
export { Radio } from "./components/forms/Radio";
export type { RadioProps } from "./components/forms/Radio";
export { Switch } from "./components/forms/Switch";
export type { SwitchProps } from "./components/forms/Switch";
export { SegmentedControl } from "./components/forms/SegmentedControl";
export type { SegmentedControlProps } from "./components/forms/SegmentedControl";
export type { Option } from "./components/forms/field";

// feedback
export { ProgressSteps } from "./components/feedback/ProgressSteps";
export type { ProgressStepsProps } from "./components/feedback/ProgressSteps";
export { Toast } from "./components/feedback/Toast";
export type { ToastProps, ToastTone } from "./components/feedback/Toast";
export { Tooltip } from "./components/feedback/Tooltip";
export type { TooltipProps } from "./components/feedback/Tooltip";
export { Dialog } from "./components/feedback/Dialog";
export type { DialogProps } from "./components/feedback/Dialog";

// navigation
export { Tabs } from "./components/navigation/Tabs";
export type { TabItem, TabsProps } from "./components/navigation/Tabs";
export { NavLink } from "./components/navigation/NavLink";
export type { NavLinkProps } from "./components/navigation/NavLink";

// brand
export { Spray } from "./components/brand/Spray";
export type { SprayBlob, SprayPalette, SprayPreset, SprayProps } from "./components/brand/Spray";
