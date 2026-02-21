import { StyleSheet, Text, View, TextInput, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native'
import React, { useState } from 'react'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import FontAwesome from '@expo/vector-icons/FontAwesome'
import CustomButton from '../../components/CustomButton'
import authStyles from '../../styles/authStyles'
import API_BASE_URL from '../../constants/api'


const Signup = () => {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [phoneNumber, setPhoneNumber] = useState('')
    const [errors, setErrors] = useState({ name: '', email: '', password: '', phoneNumber: '' })
    const router = useRouter()



    const validateName = (text) => {
        if (!text) return 'Name is required'
        if (text.length < 3) return 'Name must be more than 2 characters'
        return ''
    }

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

    const validatePhoneNumber = (text) => {
        if (!text) return 'Phone number is required'
        if (!/^\d{10}$/.test(text)) return 'Enter a valid 10-digit phone number'
        return ''
    }

    const handleNameChange = (text) => {
        setName(text)
        setErrors(prev => ({ ...prev, name: validateName(text) }))
    }

    const handleEmailChange = (text) => {
        setEmail(text)
        setErrors(prev => ({ ...prev, email: validateEmail(text) }))
    }

    const handlePasswordChange = (text) => {
        setPassword(text)
        setErrors(prev => ({ ...prev, password: validatePassword(text) }))
    }

    const handlePhoneNumberChange = (text) => {
        // Only allow numbers
        const numericText = text.replace(/[^0-9]/g, '')
        setPhoneNumber(numericText)
        setErrors(prev => ({ ...prev, phoneNumber: validatePhoneNumber(numericText) }))
    }

    const isNameValid = name && !validateName(name)
    const isEmailValid = email && !validateEmail(email)
    const isPasswordValid = password && !validatePassword(password)
    const isPhoneNumberValid = phoneNumber && !validatePhoneNumber(phoneNumber)

    const handleSignup = async () => {
        const nameErr = validateName(name)
        const emailErr = validateEmail(email)
        const passwordErr = validatePassword(password)
        const phoneErr = validatePhoneNumber(phoneNumber)

        if (nameErr || emailErr || passwordErr || phoneErr) {
            setErrors({ name: nameErr, email: emailErr, password: passwordErr, phoneNumber: phoneErr })
            return
        }

        const userData = {
            name: name,
            email: email,
            password: password,
            phoneNumber: phoneNumber
        };

        try {
            const response = await fetch(`${API_BASE_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData),
            });

            const data = await response.json();

            if (data.status === 'ok') {
                alert('Account created successfully!');
                router.replace('/(auth)/login');
            } else {
                alert(data.data || 'Something went wrong');
            }
        } catch (error) {
            console.error('Error during signup:', error);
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
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>

                    <View style={authStyles.header}>
                        <Text style={authStyles.title}>Join the Mission</Text>
                        <Text style={authStyles.subtitle}>Start your journey towards a cleaner environment today.</Text>
                    </View>

                    <View style={authStyles.form}>
                        <View style={authStyles.inputGroup}>
                            <Text style={authStyles.label}>Full Name</Text>
                            <View style={[authStyles.inputContainer, errors.name ? authStyles.inputError : null]}>
                                <FontAwesome name="user-o" size={20} color="#428475" style={authStyles.inputIcon} />
                                <TextInput
                                    style={authStyles.input}
                                    placeholder="Enter your name"
                                    value={name}
                                    onChangeText={handleNameChange}
                                />
                                {isNameValid && (
                                    <FontAwesome name="check-circle" size={20} color="#2E7D32" style={authStyles.successIcon} />
                                )}
                            </View>
                            {errors.name ? <Text style={authStyles.errorText}>{errors.name}</Text> : null}
                        </View>

                        <View style={authStyles.inputGroup}>
                            <Text style={authStyles.label}>Email Address</Text>
                            <View style={[authStyles.inputContainer, errors.email ? authStyles.inputError : null]}>
                                <FontAwesome name="envelope-o" size={20} color="#428475" style={authStyles.inputIcon} />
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
                                    placeholder="Create a password"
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

                        <View style={authStyles.inputGroup}>
                            <Text style={authStyles.label}>Phone Number</Text>
                            <View style={[authStyles.inputContainer, errors.phoneNumber ? authStyles.inputError : null]}>
                                <FontAwesome name="phone" size={20} color="#428475" style={authStyles.inputIcon} />
                                <TextInput
                                    style={authStyles.input}
                                    placeholder="Enter your phone number"
                                    value={phoneNumber}
                                    onChangeText={handlePhoneNumberChange}
                                    keyboardType="phone-pad"
                                    maxLength={10}
                                />
                                {isPhoneNumberValid && (
                                    <FontAwesome name="check-circle" size={20} color="#2E7D32" style={authStyles.successIcon} />
                                )}
                            </View>
                            {errors.phoneNumber ? <Text style={authStyles.errorText}>{errors.phoneNumber}</Text> : null}
                        </View>

                        <View style={styles.buttonContainer}>
                            <CustomButton
                                title="Create Account"
                                onPress={handleSignup}
                            />
                        </View>

                        <View style={authStyles.footer}>
                            <Text style={authStyles.footerText}>Already have an account? </Text>
                            <TouchableOpacity onPress={() => router.push('/login')}>
                                <Text style={authStyles.footerLink}>Login</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    )
}

export default Signup

const styles = StyleSheet.create({
    backButton: {
        marginTop: 10,
        marginBottom: 20,
    },
    backButtonText: {
        fontSize: 16,
        color: '#2E7D32',
        fontWeight: '600',
    },
    buttonContainer: {
        marginTop: 20,
    },
})
