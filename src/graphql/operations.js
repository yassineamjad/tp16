import { gql } from '@apollo/client';

export const DASHBOARD = gql`
  query Dashboard {
    allComptes { id solde dateCreation type }
    totalSolde { count sum average }
    transactionStats { count sumDepots sumRetraits }
    allTransactions { id montant date type compte { id } }
  }
`;
export const SAVE_ACCOUNT = gql`
  mutation SaveAccount($account: CompteRequest!) {
    saveCompte(compte: $account) { id solde dateCreation type }
  }
`;
export const ADD_TRANSACTION = gql`
  mutation AddTransaction($transaction: TransactionRequest!) {
    addTransaction(transaction: $transaction) { id montant date type compte { id solde } }
  }
`;
