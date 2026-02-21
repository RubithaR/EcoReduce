import { StyleSheet, Text, View, TextInput, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native'
import React, { useState } from 'react'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import CustomButton from '../../components/CustomButton'
import authStyles from '../../styles/authStyles'
import AsyncStorage from '@react-native-async-storage/async-storage';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import API_BASE_URL from '../../constants/api';

const Login = () => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [errors, setErrors] = useState({ email: '', password: '' })
    const router = useRouter()

    const validateEmail = (text) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!text) return 'Email is required'
        if (!regex.test(text)) return 'Enter a valid email address'
        return ''
    }

    const validatePassword = (text) => {
        if (!text) return 'Password is required'
        if (text.length < 6) return 'Password must be at least 6 characters'
        return ''
    }

    const handleEmailChange = (text) => {
        setEmail(text)
        setErrors(prev => ({ ...prev, email: validateEmail(text) }))
    }

    const handlePasswordChange = (text) => {
        setPassword(text)
        setErrors(prev => ({ ...prev, password: validatePassword(text) }))
    }

    const isEmailValid = email && !validateEmail(email)
    const isPasswordValid = password && !validatePassword(password)

    const handleLogin = async () => {
        const emailErr = validateEmail(email)
        const passwordErr = validatePassword(password)

        if (emailErr || passwordErr) {
            setErrors({ email: emailErr, password: passwordErr })
            return
        }

        const userData = {
            email: email,
            password: password
        };

        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData),
            });

            const data = await response.json();

            if (data.status === 'ok') {
                await AsyncStorage.setItem('userName', data.data.name);
                await AsyncStorage.setItem('userEmail', email);
                if (data.data.phoneNumber) {
                    await AsyncStorage.setItem('userPhoneNumber', data.data.phoneNumber);
                }
                alert('Login successful!');
                router.replace('/(tabs)');
            } else {
                alert(data.data || 'Invalid credentials');
            }
        } catch (error) {
            console.error('Error during login:', error);
            alert('Could not connect to server. Please check your connection.');
        }
    }

    return (
        <SafeAreaView style={authStyles.container}>
            <StatusBar style="dark" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={authStyles.content}
            >
                <ScrollView contentContainerStyle={authStyles.scrollContent} showsVerticalScrollIndicator={false}>
                    <View style={authStyles.header}>
                        <Text style={authStyles.title}>Welcome Back</Text>
                        <Text style={authStyles.subtitle}>Together, we can reduce plastic waste and save our planet.</Text>
                    </View>

                    <View style={authStyles.form}>
                        <View style={authStyles.inputGroup}>
                            <Text style={authStyles.label}>Email Address</Text>
                            <View style={[authStyles.inputContainer, errors.email ? authStyles.inputError : null]}>
                                <FontAwesome name="user-o" size={20} color="#428475" style={authStyles.inputIcon} />
                                <TextInput
                                    style={authStyles.input}
                                    placeholder="Enter your email"
                                    value={email}
                                    onChangeText={handleEmailChange}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                                {isEmailValid && (
                                    <FontAwesome name="check-circle" size={20} color="#2E7D32" style={authStyles.successIcon} />
                                )}
                            </View>
                            {errors.email ? <Text style={authStyles.errorText}>{errors.email}</Text> : null}
                        </View>

                        <View style={authStyles.inputGroup}>
                            <Text style={authStyles.label}>Password</Text>
                            <View style={[authStyles.inputContainer, errors.password ? authStyles.inputError : null]}>
                                <FontAwesome name="lock" size={20} color="#428475" style={authStyles.inputIcon} />
                                <TextInput
                                    style={authStyles.input}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChangeText={handlePasswordChange}
                                    secureTextEntry
                                />
                                {isPasswordValid && (
                                    <FontAwesome name="check-circle" size={20} color="#2E7D32" style={authStyles.successIcon} />
                                )}
                            </View>
                            {errors.password ? <Text style={authStyles.errorText}>{errors.password}</Text> : null}
                        </View>

                        <TouchableOpacity style={styles.forgotPassword}>
                            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                        </TouchableOpacity>

                        <CustomButton
                            title="Login"
                            onPress={handleLogin}
                        />

                        <View style={authStyles.footer}>
                            <Text style={authStyles.footerText}>Don't have an account? </Text>
                            <TouchableOpacity onPress={() => router.push('/signup')}>
                                <Text style={authStyles.footerLink}>Sign Up</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    )
}

export default Login

const styles = StyleSheet.create({
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: 30,
    },
    forgotPasswordText: {
        color: '#2E7D32',
        fontSize: 14,
        fontWeight: '600',
    },
})
