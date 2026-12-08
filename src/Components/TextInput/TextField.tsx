import { Dimensions, StyleSheet, TextInput, View } from 'react-native';

const { width } = Dimensions.get('window');

interface Props {
  placeholder: string;
  value?: string | number;
  onchangeText?: (text: string) => void;
}

export const TextField = ({
  placeholder,
  value,
  onchangeText,
}: Props) => {
  return (
    <View
      style={{
        padding: width * 0.01,
        width: width * 0.9,
        height: width * 0.12,
        borderColor: '#0B5D1E',
        borderWidth: 1,
        borderRadius: width * 0.03,
        justifyContent: 'center',
        alignSelf: 'center',
      }}
    >
      <TextInput placeholderTextColor={'grey'}
        placeholder={placeholder}
        onChangeText={onchangeText}
        value={String(value ?? '')}
      />
    </View>
  );
};

const styles = StyleSheet.create({});