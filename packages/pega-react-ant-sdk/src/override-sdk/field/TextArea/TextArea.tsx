import TextField, { type TextFieldProps } from '../TextField';

export default function TextArea(props: TextFieldProps) {
  return <TextField {...props} multiline />;
}
