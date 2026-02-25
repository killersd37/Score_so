import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { loansApi } from '../api';

const LoansScreen = ({ navigation }: any) => {
    const [loading, setLoading] = useState(false);
    const [loans, setLoans] = useState<any[]>([]);
    const [activeTab, setActiveTab] = useState<'active' | 'pending' | 'history'>('active');

    useEffect(() => {
        loadLoans();
    }, [activeTab]);

    const loadLoans = async () => {
        setLoading(true);
        try {
            let result;
            if (activeTab === 'active') {
                result = await loansApi.getMyRequests();
            } else {
                result = await loansApi.getMyRequests();
            }
            
            if (result.data) {
                setLoans(result.data);
            }
        } catch (error) {
            console.log('Error loading loans:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'APPROVED': return '#4CAF50';
            case 'ACTIVE': return '#2196F3';
            case 'PENDING': return '#FF9800';
            case 'REJECTED': return '#F44336';
            case 'REPAID': return '#9E9E9E';
            default: return '#666';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'APPROVED': return 'Approuvé';
            case 'ACTIVE': return 'Actif';
            case 'PENDING': return 'En attente';
            case 'REJECTED': return 'Rejeté';
            case 'REPAID': return 'Remboursé';
            default: return status;
        }
    };

    const filteredLoans = loans.filter(loan => {
        if (activeTab === 'active') return ['APPROVED', 'ACTIVE'].includes(loan.status);
        if (activeTab === 'pending') return loan.status === 'PENDING';
        if (activeTab === 'history') return ['REJECTED', 'REPAID'].includes(loan.status);
        return true;
    });

    return (
        <ScrollView 
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={loading} onRefresh={loadLoans} />
            }
        >
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Mes prêts</Text>
            </View>

            <View style={styles.tabs}>
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'active' && styles.tabActive]}
                    onPress={() => setActiveTab('active')}
                >
                    <Text style={[styles.tabText, activeTab === 'active' && styles.tabTextActive]}>
                        Actifs
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'pending' && styles.tabActive]}
                    onPress={() => setActiveTab('pending')}
                >
                    <Text style={[styles.tabText, activeTab === 'pending' && styles.tabTextActive]}>
                        En attente
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'history' && styles.tabActive]}
                    onPress={() => setActiveTab('history')}
                >
                    <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>
                        Historique
                    </Text>
                </TouchableOpacity>
            </View>

            <View style={styles.content}>
                {filteredLoans.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>Aucun prêt</Text>
                        <TouchableOpacity 
                            style={styles.requestButton}
                            onPress={() => navigation.navigate('LoanSimulator')}
                        >
                            <Text style={styles.requestButtonText}>Demander un prêt</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    filteredLoans.map((loan, index) => (
                        <View key={loan.id || index} style={styles.loanCard}>
                            <View style={styles.loanHeader}>
                                <View>
                                    <Text style={styles.loanAmount}>
                                        {loan.amount?.toLocaleString()} XOF
                                    </Text>
                                    <Text style={styles.loanTerm}>
                                        {loan.termMonths} mois
                                    </Text>
                                </View>
                                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(loan.status) }]}>
                                    <Text style={styles.statusText}>
                                        {getStatusLabel(loan.status)}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.loanDetails}>
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Mensualité</Text>
                                    <Text style={styles.detailValue}>
                                        {loan.monthlyPayment?.toLocaleString()} XOF
                                    </Text>
                                </View>
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Total à rembourser</Text>
                                    <Text style={styles.detailValue}>
                                        {loan.totalRepayment?.toLocaleString()} XOF
                                    </Text>
                                </View>
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Date de demande</Text>
                                    <Text style={styles.detailValue}>
                                        {new Date(loan.createdAt).toLocaleDateString('fr-FR')}
                                    </Text>
                                </View>
                                {loan.purpose && (
                                    <View style={styles.detailRow}>
                                        <Text style={styles.detailLabel}>Motif</Text>
                                        <Text style={styles.detailValue}>{loan.purpose}</Text>
                                    </View>
                                )}
                            </View>

                            {['APPROVED', 'ACTIVE'].includes(loan.status) && (
                                <TouchableOpacity style={styles.repayButton}>
                                    <Text style={styles.repayButtonText}>
                                        Effectuer un remboursement
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    ))
                )}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    header: { padding: 20, backgroundColor: '#2E7D32' },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: 'white' },
    tabs: { flexDirection: 'row', backgroundColor: 'white', padding: 10 },
    tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
    tabActive: { borderBottomColor: '#2E7D32' },
    tabText: { color: '#666', fontSize: 14 },
    tabTextActive: { color: '#2E7D32', fontWeight: 'bold' },
    content: { padding: 16 },
    emptyState: { alignItems: 'center', padding: 40 },
    emptyText: { fontSize: 18, color: '#666', marginBottom: 20 },
    requestButton: { backgroundColor: '#2E7D32', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
    requestButtonText: { color: 'white', fontWeight: 'bold' },
    loanCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12 },
    loanHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
    loanAmount: { fontSize: 24, fontWeight: 'bold', color: '#333' },
    loanTerm: { fontSize: 14, color: '#666', marginTop: 3 },
    statusBadge: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20 },
    statusText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
    loanDetails: { borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 15 },
    detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    detailLabel: { color: '#666', fontSize: 14 },
    detailValue: { fontWeight: '600', color: '#333' },
    repayButton: { marginTop: 15, backgroundColor: '#E8F5E9', padding: 12, borderRadius: 8, alignItems: 'center' },
    repayButtonText: { color: '#2E7D32', fontWeight: 'bold' },
});

export default LoansScreen;