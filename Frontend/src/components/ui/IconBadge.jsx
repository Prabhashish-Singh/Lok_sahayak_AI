const VARIANT_CLASSES = {
  brand:
    'bg-[#f9e6d5] text-[#a3441d] ring-1 ring-inset ring-[#a3441d]/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]',
  education:
    'bg-[#e8eef9] text-[#2e508c] ring-1 ring-inset ring-[#2e508c]/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]',
  rural:
    'bg-[#e5f0e6] text-[#326348] ring-1 ring-inset ring-[#326348]/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]',
  law:
    'bg-[#f0e9f8] text-[#704593] ring-1 ring-inset ring-[#704593]/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]',
  success:
    'bg-[#e5f0e6] text-[#326348] ring-1 ring-inset ring-[#326348]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]',
  neutral:
    'bg-[#f4eee7] text-[#5d554d] ring-1 ring-inset ring-[#e8dfd4] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]',
};

const SIZE_CLASSES = {
  sm: 'w-8 h-8 rounded-xl',
  md: 'w-10 h-10 rounded-xl',
  lg: 'w-12 h-12 rounded-[17px]',
};

const ICON_SIZES = {
  sm: 18,
  md: 20,
  lg: 24,
};

export default function IconBadge({
  icon: Icon,
  variant = 'brand',
  size = 'md',
  className = '',
}) {
  const variantStyle = VARIANT_CLASSES[variant] || VARIANT_CLASSES.brand;
  const sizeStyle = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const iconSize = ICON_SIZES[size] || 20;

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${sizeStyle} ${variantStyle} ${className}`}
    >
      {Icon && <Icon size={iconSize} weight="duotone" />}
    </span>
  );
}
