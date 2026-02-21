import { StyleSheet, Text, View, SafeAreaView, ScrollView } from 'react-native'
import React, { useEffect } from 'react'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import FeatureCard from '../components/FeatureCard'
import CustomButton from '../components/CustomButton'
import authStyles from '../styles/authStyles'
import AsyncStorage from '@react-native-async-storage/async-storage'

const Welcome = () => {
  const router = useRouter()

  return (
    <SafeAreaView style={authStyles.welcomeContainer}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={authStyles.welcomeScrollContent} showsVerticalScrollIndicator={false}>
        <View style={authStyles.welcomeHeader}>
          <View style={authStyles.logoContainer}>
            <View style={authStyles.logoBox}>
              <MaterialCommunityIcons name="leaf" size={40} color="#2E7D32" />
            </View>
          </View>

          <Text style={authStyles.welcomeTitle}>BinVision</Text>
          <Text style={authStyles.welcomeSubtitle}>
            Track, measure & reduce your plastic waste. Join thousands making a real impact.
          </Text>
        </View>

        <View style={authStyles.buttonSection}>
          <CustomButton
            title="Get Started"
            icon="arrow-right"
            onPress={() => router.push('/(auth)/signup')}
          />
          <CustomButton
            title="Log In"
            type="outline"
            onPress={() => router.push('/(auth)/login')}
          />
        </View>

        <View style={authStyles.featuresSection}>
          <Text style={authStyles.sectionLabel}>WHAT YOU CAN DO</Text>

          <FeatureCard
            icon="recycle"
            title="Track Waste"
            description="Log daily plastic usage & see progress"
          />

          <FeatureCard
            icon="chart-bar"
            title="View Insights"
            description="Personalized tips to cut plastic use"
          />

          <FeatureCard
            icon="account-group"
            title="Join Community"
            description="Connect with eco-minded people"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default Welcome
