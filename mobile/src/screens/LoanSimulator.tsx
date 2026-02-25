import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { scoringApi, loansApi } from '../api';

const LoanSimulatorScreen = ({ navigation }: any) => {
    const [amount, setAmount] = useState('');
    const [termMonths, setTermMonths] = useState('12');
    const [loading, setLoading] = useState(false);
    const [simulation, setSimulation] = useState<any>(null);
    const [requesting, setRequesting] = useState(false);
    const { user } = useSelector((state: RootState) => state.auth);
    const { score, eligibility } = useSelector((state: RootState) => state.data);

    const maxAmount = eligibility || score?.amountEligible || 0;
    const termOptions = [3, 6, 12, 18, 24, 36];

    useEffect(() => {
        if (amount && termMonths) {
            simulateLoan();
        } else {
            setSimulation(null);
        }
    }, [amount, termMonths]);

    const simulateLoan = async () => {
        const parsedAmount = parseInt(amount);
        const parsedTerm = parseInt(termMonths);
        
        if (isNaN(parsedAmount) || isNaN(parsedTerm)) return;

        setLoading(true);
        try {
            const result = await scoringApi.simulateLoan(parsedAmount, parsedTerm);
            if (result.data) {
                setSimulation(result.data);
            }
        } catch (error) {
            console.log('Simulation error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRequestLoan = async () => {
        if (!simulation?.eligible) {
            Alert.alert('Erreur', 'Montant non éligible');
            return;
        }

        Alert.alert(
            'Confirmer la demande',
            `Prêt de ${parseInt(amount).toLocaleString()} XOF sur ${termMonths} mois\nMensualité: ${simulation.monthlyPayment?.toLocaleString()} XOF`,
            [
                { text: 'Annuler', style: 'cancel' },
                { 
                    text: 'Confirmer', 
                    onPress: async () => {
                        setRequesting(true);
                        try {
                            const result = await loansApi.requestLoan(parseInt(amount), parseInt(termMonths));
                            if (result.data) {
                                Alert.alert('Succès', 'Demande de prêt soumise avec succès!', [
                                    { text: 'OK', onPress: () => navigation.navigate('Dashboard') }
                                ]);
                            } else if (result.error) {
                                Alert.alert('Erreur', result.error);
                            }
                        } catch (error) {
                            Alert.alert('Erreur', 'Impossible de soumettre la demande');
                        } finally {
                            setRequesting(false);
                        }
                    }
                }
            ]
        );
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Simulateur de prêt</Text>
                <Text style={styles.headerSubtitle}>
                    Montant éligible: {maxAmount.toLocaleString()} XOF
                </Text>
            </View>

            <View style={styles.content}>
                <View style={styles.inputSection}>
                    <Text style={styles.label}>Montant souhaité (XOF)</Text>
                    <TextInput
                        style={styles.input}
                        value={amount}
                        onChangeText={setAmount}
                        keyboardType="numeric"
                        placeholder="Ex: 100000"
                    />
                    <View style={styles.quickAmounts}>
                        {[50000, 100000, 200000, maxAmount].filter((v, i, a) => a.indexOf(v) === i).map((amt) => (
                            <TouchableOpacity 
                                key={amt}
                                style={[
                                    styles.quickAmount,
                                    parseInt(amount) === amt && styles.quickAmountActive
                                ]}
                                onPress={() => setAmount(amt.toString())}
                            >
                                <Text style={[
                                    styles.quickAmountText,
                                    parseInt(amount) === amt && styles.quickAmountTextActive
                                ]}>
                                    {amt.toLocaleString()}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.inputSection}>
                    <Text style={styles.label}>Durée (mois)</Text>
                    <View style={styles.termOptions}>
                        {termOptions.map((term) => (
                            <TouchableOpacity
                                key={term}
                                style={[
                                    styles.termOption,
                                    parseInt(termMonths) === term && styles.termOptionActive
                                ]}
                                onPress={() => setTermMonths(term.toString())}
                            >
                                <Text style={[
                                    styles.termText,
                                    parseInt(termMonths) === term && styles.termTextActive
                                ]}>
                                    {term} mois
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {simulation && (
                    <View style={styles.resultCard}>
                        <Text style={styles.resultTitle}>Résultats de la simulation</Text>
                        
                        <View style={styles.resultRow}>
                            <Text style={styles.resultLabel}>Montant</Text>
                            <Text style={styles.resultValue}>{parseInt(amount).toLocaleString()} XOF</Text>
                        </View>
                        
                        <View style={styles.resultRow}>
                            <Text style={styles.resultLabel}>Durée</Text>
                            <Text style={styles.resultValue}>{termMonths} mois</Text>
                        </View>
                        
                        <View style={styles.resultRow}>
                            <Text style={styles.resultLabel}>Taux d'intérêt</Text>
                            <Text style={styles.resultValue}>{simulation.interest > 0 ? '5%' : '0%'}</Text>
                        </View>
                        
                        <View style={styles.resultRow}>
                            <Text style={styles.resultLabel}>Mensualité</Text>
                            <Text style={styles.resultValueHighlight}>
                                {simulation.monthlyPayment?.toLocaleString()} XOF
                            </Text>
                        </View>
                        
                        <View style={styles.resultRow}>
                            <Text style={styles.resultLabel}>Total à rembourser</Text>
                            <Text style={styles.resultValue}>
                                {simulation.totalRepayment?.toLocaleString()} XOF
                            </Text>
                        </View>
                        
                        <View style={styles.resultRow}>
                            <Text style={styles.resultLabel}>Intérêts</Text>
                            <Text style={[styles.resultValue, { color: '#F44336' }]}>
                                {simulation.interest?.toLocaleString()} XOF
                            </Text>
                        </View>

                        <View style={[
                            styles.eligibilityBadge,
                            simulation.eligible ? styles.eligibleBadge : styles.ineligibleBadge
                        ]}>
                            <Text style={styles.eligibilityText}>
                                {simulation.eligible ? '✓ Montant éligible' : '✗ Montant exceeds your eligibility'}
                            </Text>
                        </View>
                    </View>
                )}

                <TouchableOpacity 
                    style={[
                        styles.requestButton,
                        (!simulation?.eligible || requesting) && styles.requestButtonDisabled
                    ]}
                    onPress={handleRequestLoan}
                    disabled={!simulation?.eligible || requesting}
                >
                    <Text style={styles.requestButtonText}>
                        {requesting ? 'Envoi...' : 'Demander ce prêt'}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.infoButton}
                    onPress={() => navigation.navigate('Dashboard')}
                >
                    <Text style={styles.infoButtonText}>
                        Voir mes prêts en cours
                    </Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    header: { padding: 20, backgroundColor: '#2E7D32' },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: 'white' },
    headerSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 5 },
    content: { padding: 16 },
    inputSection: { marginBottom: 20 },
    label: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 10 },
    input: { 
        backgroundColor: 'white', 
        borderRadius: 8, 
        padding: 16, 
        fontSize: 18,
        borderWidth: 1,
        borderColor: '#ddd'
    },
    quickAmounts: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, gap: 8 },
    quickAmount: { 
        backgroundColor: 'white', 
        paddingVertical: 8, 
        paddingHorizontal: 16, 
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ddd'
    },
    quickAmountActive: { backgroundColor: '#2E7D32', borderColor: '#2E7D32' },
    quickAmountText: { color: '#666', fontSize: 14 },
    quickAmountTextActive: { color: 'white' },
    termOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    termOption: { 
        backgroundColor: 'white', 
        paddingVertical: 12, 
        paddingHorizontal: 20, 
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd'
    },
    termOptionActive: { backgroundColor: '#2E7D32', borderColor: '#2E7D32' },
    termText: { color: '#666', fontSize: 14 },
    termTextActive: { color: 'white' },
    resultCard: { 
        backgroundColor: 'white', 
        borderRadius: 12, 
        padding: 20, 
        marginBottom: 20 
    },
    resultTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15 },
    resultRow: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee'
    },
    resultLabel: { color: '#666', fontSize: 14 },
    resultValue: { fontWeight: '600', color: '#333' },
    resultValueHighlight: { fontWeight: 'bold', color: '#2E7D32', fontSize: 16 },
    eligibilityBadge: { 
        marginTop: 15, 
        padding: 15, 
        borderRadius: 8, 
        alignItems: 'center' 
    },
    eligibleBadge: { backgroundColor: '#E8F5E9' },
    ineligibleBadge: { backgroundColor: '#FFEBEE' },
    eligibilityText: { fontWeight: '600', fontSize: 14 },
    requestButton: { 
        backgroundColor: '#2E7D32', 
        padding: 18, 
        borderRadius: 12, 
        alignItems: 'center',
        marginBottom: 12
    },
    requestButtonDisabled: { backgroundColor: '#ccc' },
    requestButtonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
    infoButton: { 
        borderWidth: 1, 
        borderColor: '#2E7D32', 
        padding: 16, 
        borderRadius: 12, 
        alignItems: 'center' 
    },
    infoButtonText: { color: '#2E7D32', fontSize: 16 },
});

export default LoanSimulatorScreen;