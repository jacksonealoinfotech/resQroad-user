import {
  Checkbox as AntCheckbox,
  type CheckboxProps as AntCheckboxProps,
  Radio as AntRadio,
  type RadioGroupProps as AntRadioGroupProps,
  type RadioProps as AntRadioProps,
} from 'antd';

export type CheckboxProps = AntCheckboxProps;

export function Checkbox(props: CheckboxProps) {
  return <AntCheckbox {...props} />;
}

export type RadioProps = AntRadioProps;

export function Radio(props: RadioProps) {
  return <AntRadio {...props} />;
}

export type RadioGroupProps = AntRadioGroupProps;

export function RadioGroup(props: RadioGroupProps) {
  return <AntRadio.Group {...props} />;
}
