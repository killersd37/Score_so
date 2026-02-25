import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { translations } from '../i18n/texts';
import { scoringApi, setStoredToken } from '../api';
import { setData } from '../store';

const Dashboard = ({ navigation }: any) => {
    const [lang, setLang] = useState<'fr' | 'di'>('fr');
    const [loading, setLoading] = useState(false);
    const t = translations[lang];
    const { user } = useSelector((state: RootState) => state.auth);
    const { score, eligibility } = useSelector((state: RootState) => state.data);
    const dispatch = useDispatch();

    const displayScore = score?.value || 0;
    const displayEligible = eligibility || score?.amountEligible || 0;

    useEffect(() => {
        loadScoreData();
    }, []);

    const loadScoreData = async () => {
        setLoading(true);
        try {
            const scoreResult = await scoringApi.getLatestScore();
            if (scoreResult.data) {
                dispatch(setData({
                    score: scoreResult.data,
                    loans: [],
                    eligibility: scoreResult.data.amountEligible || 0
                }));
            }
        } catch (error) {
            console.log('Score loading error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCalculateScore = async () => {
        setLoading(true);
        try {
            await scoringApi.simulateMomo();
            const result = await scoringApi.calculateScore();
            if (result.data) {
                dispatch(setData({
                    score: result.data,
                    loans: [],
                    eligibility: result.data.amountEligible || 0
                }));
                Alert.alert('Succès', `Score calculé: ${result.data.value}/100`);
            }
        } catch (error) {
            Alert.alert('Erreur', 'Impossible de calculer le score');
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (value: number) => {
        if (value >= 80) return '#4CAF50';
        if (value >= 60) return '#8BC34A';
        if (value >= 40) return '#FFC107';
        return '#F44336';
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.welcomeText}>{t.welcome}, {user?.fullName || 'User'}</Text>
                    <Text style={styles.phoneText}>{user?.phoneNumber}</Text>
                </View>
                <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
                    <View style={styles.profileButton}>
                        <Text style={styles.profileInitial}>
                            {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                        </Text>
                    </View>
                </TouchableOpacity>
            </View>

            <View style={styles.scoreCard}>
                <Text style={styles.scoreLabel}>Votre score</Text>
                {loading ? (
                    <ActivityIndicator size="large" color="#2E7D32" />
                ) : (
                    <>
                        <View style={[styles.scoreCircle, { borderColor: getScoreColor(displayScore) }]}>
                            <Text style={styles.scoreValue}>{displayScore}</Text>
                        </View>
                        <Text style={styles.eligibleText}>
                            Montant éligible: {displayEligible.toLocaleString()} XOF
                        </Text>
                    </>
                )}
            </View>

            <View style={styles.quickActions}>
                <TouchableOpacity 
                    style={[styles.quickAction, loading && styles.buttonDisabled]} 
                    onPress={handleCalculateScore}
                    disabled={loading}
                >
                    <Text style={styles.quickActionIcon}>📊</Text>
                    <Text style={styles.quickActionText}>
                        {loading ? 'Calcul...' : 'Calculer score'}
                    </Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={styles.quickAction}
                    onPress={() => navigation.navigate('LoanSimulator')}
                >
                    <Text style={styles.quickActionIcon}>💰</Text>
                    <Text style={styles.quickActionText}>Simuler prêt</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={styles.quickAction}
                    onPress={() => navigation.navigate('Loans')}
                >
                    <Text style={styles.quickActionIcon}>📋</Text>
                    <Text style={styles.quickActionText}>Mes prêts</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={styles.quickAction}
                    onPress={() => navigation.navigate('History')}
                >
                    <Text style={styles.quickActionIcon}>📈</Text>
                    <Text style={styles.quickActionText}>Historique</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Actions rapides</Text>
                
                <TouchableOpacity 
                    style={styles.actionCard}
                    onPress={() => navigation.navigate('LoanSimulator')}
                >
                    <View style={styles.actionIcon}>
                        <Text>💳</Text>
                    </View>
                    <View style={styles.actionInfo}>
                        <Text style={styles.actionTitle}>Demander un prêt</Text>
                        <Text style={styles.actionSubtitle}>
                            Hasta {displayEligible.toLocaleString()} XOF
                        </Text>
                    </View>
                    <Text style={styles.actionArrow}>›</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.actionCard}
                    onPress={() => navigation.navigate('Loans')}
                >
                    <View style={styles.actionIcon}>
                        <Text>📊</Text>
                    </View>
                    <View style={styles.actionInfo}>
                        <Text style={styles.actionTitle}>Suivre mes prêts</Text>
                        <Text style={styles.actionSubtitle}>
                            Status et remboursements
                        </Text>
                    </View>
                    <Text style={styles.actionArrow}>›</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.actionCard}
                    onPress={() => navigation.navigate('History')}
                >
                    <View style={styles.actionIcon}>
                        <Text>📈</Text>
                    </View>
                    <View style={styles.actionInfo}>
                        <Text style={styles.actionTitle}>Historique des scores</Text>
                        <Text style={styles.actionSubtitle}>
                            Voir l'évolution
                        </Text>
                    </View>
                    <Text style={styles.actionArrow}>›</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.actionCard}
                    onPress={() => navigation.navigate('Profile')}
                >
                    <View style={styles.actionIcon}>
                        <Text>👤</Text>
                    </View>
                    <View style={styles.actionInfo}>
                        <Text style={styles.actionTitle}>Mon profil</Text>
                        <Text style={styles.actionSubtitle}>
                            Gérer mes informations
                        </Text>
                    </View>
                    <Text style={styles.actionArrow}>›</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity 
                    onPress={() => {
                        setStoredToken(null);
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'Login' }],
                        });
                    }}
                >
                    <Text style={styles.logoutText}>Se déconnecter</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    header: { 
        padding: 20, 
        backgroundColor: '#2E7D32', 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
    },
    welcomeText: { color: 'white', fontSize: 20, fontWeight: 'bold' },
    phoneText: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 3 },
    profileButton: { 
        width: 44, 
        height: 44, 
        borderRadius: 22, 
        backgroundColor: 'white', 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    profileInitial: { fontSize: 18, fontWeight: 'bold', color: '#2E7D32' },
    scoreCard: {
        margin: 20,
        padding: 30,
        backgroundColor: 'white',
        borderRadius: 20,
        alignItems: 'center',
        elevation: 4
    },
    scoreLabel: { fontSize: 16, color: '#666', marginBottom: 15 },
    scoreCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 8,
        justifyContent: 'center',
        alignItems: 'center'
    },
    scoreValue: { fontSize: 36, fontWeight: 'bold', color: '#2E7D32' },
    eligibleText: { marginTop: 15, fontSize: 16, color: '#666' },
    quickActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingHorizontal: 10,
        marginBottom: 20
    },
    quickAction: { alignItems: 'center' },
    quickActionIcon: { fontSize: 24, marginBottom: 5 },
    quickActionText: { fontSize: 11, color: '#666' },
    buttonDisabled: { opacity: 0.5 },
    section: { padding: 20, paddingTop: 0 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#333' },
    actionCard: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        elevation: 2,
    },
    actionIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#E8F5E9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionInfo: { flex: 1, marginLeft: 15 },
    actionTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
    actionSubtitle: { fontSize: 12, color: '#666', marginTop: 2 },
    actionArrow: { fontSize: 24, color: '#ccc' },
    footer: { padding: 20, alignItems: 'center' },
    logoutText: { color: '#F44336', fontSize: 14 },
});

export default Dashboard;