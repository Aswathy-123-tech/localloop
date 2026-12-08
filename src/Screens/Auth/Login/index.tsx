import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useState} from 'react';
import {getAuth, signInWithEmailAndPassword} from '@react-native-firebase/auth';

const {width, height} = Dimensions.get('window');

const BRAND = '#0B5D1E';
const INK = '#14231A';
const MUTED = '#566359';
const BORDER = '#DCE6DD';
const ERROR = '#B3261E';

export const Login = () => {
  const navigation = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paswdError, setPaswdError] = useState('');
  const [emailError, setEmailError] = useState('');

  const handleLogin = async () => {
    if (loading) {
      return;
    }
    setEmailError('');
    setPaswdError('');
    setError('');
    if (!email) {
      setEmailError('Please enter email');
      return;
    }
    if (!password) {
      setPaswdError('Please enter password');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(getAuth(), email.trim(), password);
    } catch (err: any) {
      const code = err?.code;
      console.log('Auth error code:', code);
      if (code === 'auth/invalid-email') {
        setEmailError('Invalid email address');
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/user-not-found' ||
        code === 'auth/wrong-password'
      ) {
        setError('Invalid email or password');
      } else if (code === 'auth/too-many-requests') {
        setError('Too many attempts. Please try again later');
      } else {
        setError(err?.message || 'Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar backgroundColor={BRAND} barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Brand header */}
        <View style={styles.top}>
          <View style={styles.circle} />
          <View style={styles.logo}>
            <Text style={styles.logoText}>L</Text>
          </View>
          <Text style={styles.brand}>LocalLoop</Text>
          <Text style={styles.tagline}>Trusted home services, one tap away</Text>
        </View>

        {/* Form sheet */}
        <View style={styles.sheet}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Log in to continue</Text>

          <Text style={styles.label}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="#8A968D"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            style={[styles.input, !!emailError && styles.inputError]}
          />
          {!!emailError && <Text style={styles.error}>{emailError}</Text>}

          <Text style={[styles.label, styles.labelGap]}>Password</Text>
          <View style={[styles.inputRow, !!paswdError && styles.inputError]}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor="#8A968D"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              style={styles.inputFlex}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(s => !s)}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Text style={styles.showText}>
                {showPassword ? 'Hide' : 'Show'}
              </Text>
            </TouchableOpacity>
          </View>
          {!!paswdError && <Text style={styles.error}>{paswdError}</Text>}

          {!!error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorBoxText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.button, loading && styles.buttonOff]}
            disabled={loading}
            onPress={handleLogin}>
            <Text style={styles.buttonText}>
              {loading ? 'Logging in...' : 'Log in'}
            </Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account?</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Text style={styles.footerLink}> Register</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: BRAND},
  scroll: {flexGrow: 1},

  /* Header */
  top: {
    height: height * 0.3,
    paddingHorizontal: width * 0.07,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  circle: {
    position: 'absolute',
    right: -width * 0.12,
    top: -width * 0.12,
    width: width * 0.5,
    height: width * 0.5,
    borderRadius: width * 0.25,
    backgroundColor: '#1C7A33',
  },
  logo: {
    width: width * 0.14,
    height: width * 0.14,
    borderRadius: width * 0.045,
    backgroundColor: '#F6B93B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {fontSize: width * 0.065, fontWeight: '800', color: INK},
  brand: {
    fontSize: width * 0.07,
    fontWeight: '800',
    color: '#fff',
    marginTop: height * 0.02,
  },
  tagline: {
    fontSize: width * 0.035,
    color: '#BFE3C6',
    marginTop: height * 0.005,
  },

  /* Sheet */
  sheet: {
    flex: 1,
    minHeight: height * 0.7,
    backgroundColor: '#F5F8F4',
    borderTopLeftRadius: width * 0.08,
    borderTopRightRadius: width * 0.08,
    paddingHorizontal: width * 0.06,
    paddingTop: height * 0.035,
    paddingBottom: height * 0.04,
  },
  title: {fontSize: width * 0.06, fontWeight: '800', color: INK},
  subtitle: {
    fontSize: width * 0.035,
    color: MUTED,
    marginTop: height * 0.005,
    marginBottom: height * 0.03,
  },

  label: {
    fontSize: width * 0.033,
    fontWeight: '700',
    color: INK,
    marginBottom: height * 0.01,
  },
  labelGap: {marginTop: height * 0.02},
  input: {
    height: height * 0.065,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: width * 0.035,
    paddingHorizontal: width * 0.035,
    fontSize: width * 0.038,
    color: INK,
  },
  inputRow: {
    height: height * 0.065,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: width * 0.035,
    paddingHorizontal: width * 0.035,
  },
  inputFlex: {flex: 1, fontSize: width * 0.038, color: INK, padding: 0},
  inputError: {borderColor: ERROR},
  showText: {fontSize: width * 0.035, fontWeight: '700', color: BRAND},
  error: {fontSize: width * 0.032, color: ERROR, marginTop: height * 0.008},
  errorBox: {
    backgroundColor: '#FCE8E6',
    borderRadius: width * 0.03,
    padding: width * 0.03,
    marginTop: height * 0.02,
  },
  errorBoxText: {fontSize: width * 0.035, color: ERROR, fontWeight: '600'},

  button: {
    height: height * 0.065,
    borderRadius: height * 0.0325,
    backgroundColor: BRAND,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: height * 0.035,
  },
  buttonOff: {opacity: 0.6},
  buttonText: {color: '#fff', fontSize: width * 0.04, fontWeight: '700'},

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: height * 0.03,
  },
  footerText: {fontSize: width * 0.035, color: MUTED},
  footerLink: {fontSize: width * 0.035, fontWeight: '800', color: BRAND},
});
