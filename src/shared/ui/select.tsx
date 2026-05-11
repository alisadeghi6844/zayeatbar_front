import { cn } from '@/utils';
import ReactSelect, { type OnChangeValue, type Props as ReactSelectProps } from 'react-select';

export type SelectOption<TValue extends string = string> = { value: TValue; label: string };

type AppSelectProps<TValue extends string, IsMulti extends boolean = false> = Omit<
  ReactSelectProps<SelectOption<TValue>, IsMulti>,
  'options' | 'value' | 'onChange'
> & {
  options: SelectOption<TValue>[];
  value: IsMulti extends true ? SelectOption<TValue>[] : SelectOption<TValue> | null;
  onChange: (
    value: IsMulti extends true ? SelectOption<TValue>[] : SelectOption<TValue> | null
  ) => void;
  isMulti?: IsMulti;
  invalid?: boolean;
  errorMessage?: string;
  containerClassName?: string;
  /** ارتفاع کوتاه‌تر (مثلاً h-10) هم‌تراز با Input */
  compact?: boolean;
  /**
   * متن کنترل، مقدار و آیتم‌های منو کوچک‌تر — معمولاً با `compact` برای سایدبار فیلتر.
   */
  dense?: boolean;
  /** رندر منو روی `document.body` — برای والد با overflow مخفی (مثلاً سایدبار فیلتر) */
  menuPortalTarget?: HTMLElement | null;
  /** کنترل با `cursor-pointer` (مثلاً سکشن تعیین قیمت) به‌جای `cursor-text` */
  controlPointer?: boolean;
};

export function AppSelect<TValue extends string, IsMulti extends boolean = false>({
  className,
  options,
  value,
  onChange,
  placeholder,
  isDisabled,
  isLoading,
  invalid = false,
  errorMessage,
  containerClassName,
  compact = false,
  dense = false,
  menuPortalTarget,
  controlPointer = false,
  isMulti,
  ...props
}: AppSelectProps<TValue, IsMulti>) {
  const compactDense = compact && dense;
  const controlText = compact ? (compactDense ? 'text-[11px]' : 'text-sm') : 'text-[15px]';
  const valueText = compact ? (compactDense ? 'text-[11px]' : 'text-sm') : 'text-[15px]';
  const menuItemText = compactDense ? 'text-[12px] py-1.5' : 'text-[15px] py-2';
  const emptyText = compactDense ? 'text-[12px]' : 'text-[15px]';
  const handleChange = (next: OnChangeValue<SelectOption<TValue>, IsMulti>) => {
    onChange(next as IsMulti extends true ? SelectOption<TValue>[] : SelectOption<TValue> | null);
  };

  return (
    <div className={cn('w-full space-y-1', containerClassName)}>
      <ReactSelect
        {...props}
        options={options}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        isDisabled={isDisabled}
        isLoading={isLoading}
        menuPortalTarget={menuPortalTarget ?? undefined}
        menuPosition={menuPortalTarget ? 'fixed' : undefined}
        styles={
          menuPortalTarget
            ? {
                menuPortal: (base) => ({ ...base, zIndex: 3000 }),
                menu: (base) => ({ ...base, zIndex: 3000 }),
              }
            : undefined
        }
        isRtl
        unstyled
        className={cn('w-full', className)}
        isMulti={isMulti}
        classNames={{
          control: (state) =>
            cn(
              'flex w-full rounded-xl border bg-background px-3 shadow-sm ring-offset-background transition-colors',
              state.isDisabled
                ? 'cursor-not-allowed opacity-50'
                : controlPointer
                  ? 'cursor-pointer'
                  : 'cursor-text',
              compact
                ? cn(
                    'h-10 min-h-[2.5rem] rounded-md md:max-[998px]:h-9 md:max-[998px]:min-h-[2.25rem]',
                    controlText
                  )
                : cn('h-12 md:max-[998px]:h-10', controlText),
              invalid
                ? 'border-destructive bg-destructive/10 text-destructive'
                : compact
                  ? 'border-muted-foreground/25'
                  : 'border-input',
              state.isFocused && !invalid && 'border-primary',
              state.isFocused && 'outline-none ring-0',
              !invalid && !compact && 'hover:border-slate-300',
              !invalid && compact && 'hover:border-muted-foreground/35'
            ),
          // بدون `display:flex` — react-select برای تک‌مقدار `display:grid` می‌گذارد؛ `flex` باعث شکستن gridArea و بیرون‌زدن متن (به‌ویژه RTL) می‌شود.
          valueContainer: () => 'min-w-0 flex-1 items-center gap-2 overflow-hidden py-0',
          placeholder: () =>
            cn(
              'min-w-0 truncate',
              compactDense && 'text-[11px]',
              invalid ? 'text-destructive/70' : 'text-muted-foreground/90'
            ),
          singleValue: () =>
            cn(
              'min-w-0 max-w-full truncate font-semibold leading-snug',
              valueText,
              invalid ? 'text-destructive' : 'text-foreground'
            ),
          input: () =>
            cn(invalid ? 'text-destructive' : 'text-foreground', compactDense && 'text-[11px]'),
          indicatorsContainer: () => 'flex items-center gap-1',
          dropdownIndicator: () => 'cursor-pointer text-muted-foreground px-1',
          clearIndicator: () => 'cursor-pointer text-muted-foreground px-1',
          indicatorSeparator: () => 'hidden',
          menu: () =>
            'mt-2 overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-md z-50',
          menuList: () => 'p-1',
          option: (state) =>
            cn(
              'cursor-pointer rounded-lg px-3',
              menuItemText,
              state.isFocused && 'bg-muted',
              state.isSelected && 'bg-primary text-primary-foreground'
            ),
          noOptionsMessage: () => cn('px-3 py-2 text-muted-foreground', emptyText),
          loadingMessage: () => cn('px-3 py-2 text-muted-foreground', emptyText),
          multiValue: () =>
            cn(
              'my-1 flex shrink-0 items-center gap-0.5 rounded-md bg-muted/90 text-foreground',
              compact ? 'py-0.5 pe-1 ps-2 text-sm' : 'py-1 pe-1 ps-2'
            ),
          multiValueLabel: () =>
            cn(compactDense ? 'text-[11px] font-semibold' : 'text-sm font-semibold'),
          multiValueRemove: () =>
            cn(
              'flex cursor-pointer items-center justify-center rounded p-1 text-muted-foreground transition-colors',
              'hover:bg-destructive/15 hover:text-destructive'
            ),
        }}
      />
      {errorMessage ? <p className="text-sm text-destructive">{errorMessage}</p> : null}
    </div>
  );
}
