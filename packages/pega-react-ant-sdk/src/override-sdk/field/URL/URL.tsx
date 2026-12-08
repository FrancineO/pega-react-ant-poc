import TextField, { type TextFieldProps } from '../TextField';

export default function URL(props: TextFieldProps) {
  return <TextField {...props} inputType='url' readOnlyAsTextInput />;
}
