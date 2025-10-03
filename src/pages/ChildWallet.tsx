import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useBalance } from "@/contexts/BalanceContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { balanceApi, transactionsApi, BalanceDto, TransactionDto, handleApiError } from "@/services/api";

const ChildWallet = () => {
  const { user } = useAuth();
  const { balance, updateBalance } = useBalance();
  const [transactions, setTransactions] = useState<TransactionDto[]>([]);
  const [balanceData, setBalanceData] = useState<BalanceDto | null>(null);
  const [loading, setLoading] = useState(true);

  // Load balance and transactions from API
  useEffect(() => {
    const loadWalletData = async () => {
      if (!user?.childId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const [balanceResult, transactionsResult] = await Promise.all([
          balanceApi.getChildBalance(user.childId),
          transactionsApi.getChildTransactions(user.childId)
        ]);

        console.log('API Results:', { balanceResult, transactionsResult });
        
        setBalanceData(balanceResult);
        setTransactions(Array.isArray(transactionsResult) ? transactionsResult : []);
        
        // Update the global balance context
        updateBalance(balanceResult.currentBalance);
      } catch (error) {
        console.error('Failed to load wallet data:', error);
        
        // Fallback to sample data if API fails
        const sampleTransactions: TransactionDto[] = [
          {
            id: "1",
            date: "July 20, 2024",
            description: "Completed 'Clean your room' task",
            amount: 50,
            type: 'earned'
          },
          {
            id: "2",
            date: "July 19, 2024",
            description: "Redeemed 'Toy Car' reward",
            amount: 100,
            type: 'spent'
          },
          {
            id: "3",
            date: "July 18, 2024",
            description: "Completed 'Walk the dog' task",
            amount: 25,
            type: 'earned'
          },
          {
            id: "4",
            date: "July 17, 2024",
            description: "Completed 'Do homework' task",
            amount: 75,
            type: 'earned'
          },
          {
            id: "5",
            date: "July 16, 2024",
            description: "Redeemed 'Ice Cream' reward",
            amount: 20,
            type: 'spent'
          }
        ];

        setTransactions(sampleTransactions);
        setBalanceData({
          currentBalance: 255,
          totalEarned: 150,
          totalSpent: 120
        });
      } finally {
        setLoading(false);
      }
    };

    loadWalletData();
  }, [user?.childId, updateBalance]);

  const formatPoints = (amount: number) => {
    return `${amount} pts`;
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="text-gray-600">Loading wallet data...</p>
          </div>
        </div>
      </div>
    );
  }

  const currentBalance = balanceData?.currentBalance ?? balance;
  const totalEarned = balanceData?.totalEarned ?? 0;
  const totalSpent = balanceData?.totalSpent ?? 0;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header Section */}
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-gray-900">Points Balance</h2>
        <p className="mt-2 text-gray-500">View your current points and transaction history.</p>
      </div>

      {/* Balance Cards */}
      <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {/* Current Balance Card */}
        <Card className="bg-primary-500 text-white shadow-lg border-0">
          <CardContent className="p-6">
            <p className="text-lg font-medium">Current Points</p>
            <p className="text-5xl font-bold tracking-tight">{formatPoints(currentBalance)}</p>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="shadow-md">
            <CardContent className="p-4 flex flex-col items-center justify-center">
              <p className="text-sm font-medium text-gray-500">Total Earned</p>
              <p className="text-2xl font-bold text-green-600">+{formatPoints(totalEarned)}</p>
            </CardContent>
          </Card>
          <Card className="shadow-md">
            <CardContent className="p-4 flex flex-col items-center justify-center">
              <p className="text-sm font-medium text-gray-500">Total Spent</p>
              <p className="text-2xl font-bold text-red-500">-{formatPoints(totalSpent)}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Transaction History */}
      <Card className="shadow-md">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-xl font-bold text-gray-900">Transaction History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Description
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {Array.isArray(transactions) && transactions.length > 0 ? (
                  transactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {transaction.date}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-800">
                        {transaction.description}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                        <span className={transaction.type === 'earned' ? 'text-green-600' : 'text-red-500'}>
                          {transaction.type === 'earned' ? '+' : '-'}{formatPoints(transaction.amount)}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                      No transactions found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ChildWallet;
