'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Charts } from '@/components/dashboard/Charts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Car, 
  AlertCircle, 
  CheckCircle, 
  Bell, 
  Calendar,
  FileText,
  CreditCard,
  TrendingUp,
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

export default function DashboardPage() {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [stats, setStats] = useState({
    totalVehicles: 0,
    pendingFines: 0,
    paidFines: 0,
    upcomingRenewals: 0,
    notifications: 0,
    documents: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard/stats');
      const data = await response.json();
      setStats(data.stats);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load dashboard data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome back, {session?.user?.name}!
        </h1>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm">
            <Bell className="w-4 h-4 mr-2" />
            Notifications
          </Button>
          <Button variant="outline" size="sm">
            <Calendar className="w-4 h-4 mr-2" />
            Calendar
          </Button>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        <StatsCard
          title="Total Vehicles"
          value={stats.totalVehicles}
          icon={Car}
          description="Registered vehicles"
          trend="+12%"
          color="blue"
        />
        <StatsCard
          title="Pending Fines"
          value={stats.pendingFines}
          icon={AlertCircle}
          description="Unpaid violations"
          trend="+5%"
          color="red"
        />
        <StatsCard
          title="Paid Fines"
          value={stats.paidFines}
          icon={CheckCircle}
          description="Successfully paid"
          trend="+8%"
          color="green"
        />
        <StatsCard
          title="Upcoming Renewals"
          value={stats.upcomingRenewals}
          icon={Calendar}
          description="Due in 30 days"
          trend="+3"
          color="yellow"
        />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Monthly Fine Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Charts type="line" data={[]} />
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Car className="w-5 h-5 mr-2" />
              Vehicle Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Charts type="pie" data={[]} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}