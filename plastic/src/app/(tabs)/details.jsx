import { StyleSheet, Text, View, SafeAreaView, ScrollView } from 'react-native'
import React from 'react'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { StatusBar } from 'expo-status-bar'
import authStyles from '../../styles/authStyles'

const Details = () => {
    const history = [
        { id: 1, title: 'Grocery Shopping', date: 'Feb 10', debit: 3, credit: 2 },
        { id: 2, title: 'Coffee Run', date: 'Feb 9', debit: 1, credit: 1 },
        { id: 3, title: 'Online Order', date: 'Feb 8', debit: 4, credit: 0 },
        { id: 4, title: 'Lunch Takeaway', date: 'Feb 7', debit: 2, credit: 3 },
        { id: 5, title: 'Supermarket', date: 'Feb 6', debit: 1, credit: 4 },
    ]

    return (
        <SafeAreaView style={authStyles.dashContainer}>
            <StatusBar style="dark" translucent={true} />
            <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={authStyles.screenTitle}>Details</Text>
                <Text style={authStyles.screenSubtitle}>Your plastic usage history</Text>

                <View style={authStyles.summaryRow}>
                    <View style={[authStyles.summaryBox, { backgroundColor: '#FFF1F1' }]}>
                        <Text style={[authStyles.summaryValue, { color: '#D32F2F' }]}>11</Text>
                        <Text style={[authStyles.summaryLabel, { color: '#D32F2F' }]}>Total Debit</Text>
                    </View>
                    <View style={[authStyles.summaryBox, { backgroundColor: '#F1FFF5' }]}>
                        <Text style={[authStyles.summaryValue, { color: '#2E7D32' }]}>10</Text>
                        <Text style={[authStyles.summaryLabel, { color: '#2E7D32' }]}>Total Credit</Text>
                    </View>
                </View>

                <Text style={authStyles.historySectionTitle}>HISTORY</Text>

                {history.map((item) => (
                    <View key={item.id} style={authStyles.card}>
                        <View style={authStyles.cardIconBox}>
                            <MaterialCommunityIcons name="calendar-outline" size={24} color="#666" />
                        </View>
                        <View style={authStyles.cardContent}>
                            <Text style={authStyles.cardTitle}>{item.title}</Text>
                            <Text style={authStyles.cardDescription}>{item.date}</Text>
                        </View>
                        <View style={authStyles.cardStats}>
                            <View style={authStyles.cardStatItem}>
                                <MaterialCommunityIcons name="trending-up" size={16} color="#D32F2F" />
                                <Text style={[authStyles.cardStatText, { color: '#D32F2F' }]}>{item.debit}</Text>
                            </View>
                            <View style={authStyles.cardStatItem}>
                                <MaterialCommunityIcons name="trending-down" size={16} color="#2E7D32" />
                                <Text style={[authStyles.cardStatText, { color: '#2E7D32' }]}>{item.credit}</Text>
                            </View>
                        </View>
                    </View>
                ))}
            </ScrollView>
        </SafeAreaView>
    )
}

export default Details
