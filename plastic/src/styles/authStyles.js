import { StyleSheet, Platform } from 'react-native';

const authStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7F5',
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        padding: 24,
        flexGrow: 1,
        justifyContent: 'center',
    },
    header: {
        marginBottom: 40,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#1B5E20',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        lineHeight: 22,
    },
    form: {
        width: '100%',
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1B5E20',
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        paddingHorizontal: 16,
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        paddingVertical: 14,
        fontSize: 16,
        color: '#121212',
    },
    inputError: {
        borderColor: '#D32F2F',
    },
    errorText: {
        color: '#D32F2F',
        fontSize: 12,
        marginTop: 4,
        marginLeft: 4,
    },
    successIcon: {
        marginLeft: 10,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 24,
    },
    footerText: {
        color: '#666',
        fontSize: 14,
    },
    footerLink: {
        color: '#2E7D32',
        fontSize: 14,
        fontWeight: '700',
    },
    // Welcome Screen Styles
    welcomeContainer: {
        flex: 1,
        backgroundColor: '#F5F7F5',
    },
    welcomeScrollContent: {
        padding: 24,
        paddingTop: 60,
        flexGrow: 1,
    },
    welcomeHeader: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoContainer: {
        marginBottom: 24,
    },
    logoBox: {
        width: 80,
        height: 80,
        borderRadius: 20,
        backgroundColor: '#E8F5E9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    welcomeTitle: {
        fontSize: 32,
        fontWeight: '800',
        color: '#121212',
        marginBottom: 12,
        textAlign: 'center',
    },
    welcomeSubtitle: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        lineHeight: 24,
        paddingHorizontal: 20,
    },
    buttonSection: {
        marginBottom: 40,
        width: '100%',
    },
    featuresSection: {
        width: '100%',
    },
    sectionLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#8E8E8E',
        marginBottom: 16,
        letterSpacing: 1,
    },
    // Dashboard Styles
    dashContainer: {
        flex: 1,
        backgroundColor: '#F7F9F7',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'android' ? 30 : 0,
    },
    dashHeader: {
        marginTop: 20,
        marginBottom: 20,
    },
    greetingText: {
        fontSize: 16,
        color: '#666',
        fontWeight: '500',
    },
    userName: {
        fontSize: 32,
        fontWeight: '800',
        color: '#121212',
    },
    scanContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 10,
    },
    scanRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    scanCircle: {
        width: 160,
        height: 160,
        borderRadius: 80,
        backgroundColor: '#2E7D32',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    uploadButton: {
        width: 60,
        height: 60,
        borderRadius: 15,
        backgroundColor: '#E8F5E9',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 20,
        borderWidth: 1,
        borderColor: '#C8E6C9',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    scanText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
        marginTop: 8,
    },
    scanSubText: {
        fontSize: 13,
        color: '#666',
        marginTop: 10,
        textAlign: 'center',
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
        height: 220, // Explicit height for the row to prevent overlap
    },
    statBox: {
        width: '48%',
        borderRadius: 20,
        padding: 16,
        height: 220,
        overflow: 'hidden',
        elevation: 2, // Add slight shadow to help depth
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    debitBox: {
        backgroundColor: '#FFF1F1',
        borderWidth: 1,
        borderColor: '#FFDEDE',
    },
    creditBox: {
        backgroundColor: '#F1FFF5',
        borderWidth: 1,
        borderColor: '#D0F7DC',
    },
    statHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    statIconBox: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    debitIconBox: {
        backgroundColor: '#FFE4E4',
    },
    creditIconBox: {
        backgroundColor: '#E0FBE8',
    },
    statTitle: {
        fontSize: 14,
        fontWeight: '700',
    },
    debitTitle: {
        color: '#D32F2F',
    },
    creditTitle: {
        color: '#2E7D32',
    },
    statItemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    statItemName: {
        fontSize: 13,
        fontWeight: '600',
        color: '#121212',
    },
    statItemDate: {
        fontSize: 10,
        color: '#8E8E8E',
    },
    statItemCount: {
        fontSize: 10,
        fontWeight: '600',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
    },
    debitItemCount: {
        backgroundColor: '#FFE4E4',
        color: '#D32F2F',
    },
    creditItemValue: {
        fontSize: 32,
        fontWeight: '800',
        color: '#2E7D32',
        textAlign: 'center',
        marginTop: 10,
    },
    creditItemSub: {
        fontSize: 11,
        color: '#2E7D32',
        textAlign: 'center',
        marginTop: 5,
        opacity: 0.8,
    },
    weeklyCard: {
        backgroundColor: '#FFF',
        borderRadius: 20,
        padding: 20,
        marginTop: 25,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    weeklyTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#8E8E8E',
        marginBottom: 20,
        letterSpacing: 1,
    },
    weeklyStatsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    weeklyStatItem: {
        alignItems: 'center',
    },
    weeklyStatValue: {
        fontSize: 22,
        fontWeight: '800',
        color: '#121212',
    },
    weeklyStatLabel: {
        fontSize: 11,
        color: '#8E8E8E',
        marginTop: 4,
    },
    // List Card Styles (Recycle, Details, Map)
    screenTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: '#121212',
        marginTop: 20,
        marginBottom: 4,
    },
    screenSubtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 24,
    },
    card: {
        backgroundColor: '#FFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    cardIconBox: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#E8F5E9',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    cardContent: {
        flex: 1,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#121212',
        marginBottom: 4,
    },
    cardDescription: {
        fontSize: 13,
        color: '#666',
        lineHeight: 18,
    },
    cardStats: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    cardStatItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 12,
    },
    cardStatText: {
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 4,
    },
    // Details Screen specific
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    summaryBox: {
        flex: 0.48,
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    summaryValue: {
        fontSize: 24,
        fontWeight: '800',
        marginBottom: 4,
    },
    summaryLabel: {
        fontSize: 12,
        fontWeight: '600',
    },
    historySectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#8E8E8E',
        marginBottom: 16,
        letterSpacing: 1,
    },
    // Map Screen specific
    mapPlaceholder: {
        height: 250,
        backgroundColor: '#E8F5E9',
        borderRadius: 20,
        marginBottom: 24,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#C8E6C9',
        borderStyle: 'dashed',
    },
    mapLabel: {
        fontSize: 16,
        fontWeight: '700',
        color: '#2E7D32',
        marginTop: 12,
    },
    distanceText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#2E7D32',
    },
});

export default authStyles;
