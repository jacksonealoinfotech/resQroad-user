import {
  Avatar as AntAvatar,
  type AvatarProps as AntAvatarProps,
  Badge as AntBadge,
  type BadgeProps as AntBadgeProps,
  Drawer as AntDrawer,
  type DrawerProps as AntDrawerProps,
  Dropdown as AntDropdown,
  type DropdownProps as AntDropdownProps,
  Modal as AntModal,
  type ModalProps as AntModalProps,
  Skeleton as AntSkeleton,
  type SkeletonProps as AntSkeletonProps,
  Tag as AntTag,
  type TagProps as AntTagProps,
  Tooltip as AntTooltip,
  type TooltipProps as AntTooltipProps,
} from 'antd';

export type BadgeProps = AntBadgeProps;
export function Badge(props: BadgeProps) {
  return <AntBadge {...props} />;
}

export type StatusTagProps = AntTagProps;
export function StatusTag(props: StatusTagProps) {
  return <AntTag {...props} />;
}

export type AvatarProps = AntAvatarProps;
export function Avatar(props: AvatarProps) {
  return <AntAvatar {...props} />;
}

export type TooltipProps = AntTooltipProps;
export function Tooltip(props: TooltipProps) {
  return <AntTooltip {...props} />;
}

export type DropdownProps = AntDropdownProps;
export function Dropdown(props: DropdownProps) {
  return <AntDropdown {...props} />;
}

export type ModalProps = AntModalProps;
export function Modal({ destroyOnHidden = true, centered = true, ...props }: ModalProps) {
  return <AntModal destroyOnHidden={destroyOnHidden} centered={centered} {...props} />;
}

export type DrawerProps = AntDrawerProps;
export function Drawer({ destroyOnHidden = true, ...props }: DrawerProps) {
  return <AntDrawer destroyOnHidden={destroyOnHidden} {...props} />;
}

export type SkeletonProps = AntSkeletonProps;
export function Skeleton({ active = true, ...props }: SkeletonProps) {
  return <AntSkeleton active={active} {...props} />;
}
