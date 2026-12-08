import TextField, { type TextFieldProps } from '../TextField';

export default function Email(props: TextFieldProps) {
  return <TextField {...props} inputType='email' readOnlyAsTextInput />;
}
