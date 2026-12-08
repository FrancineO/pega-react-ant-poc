import TextField, { type TextFieldProps } from '../TextField';

export default function Integer(props: TextFieldProps) {
  return <TextField {...props} integerMode readOnlyAsTextInput />;
}
