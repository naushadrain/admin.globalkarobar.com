import { TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent } from "./Card";

export const StatCard = ({
  title,
  value,
  trend,
  icon: Icon,
  iconBg
}: {
  title: string;
  value: number | string;
  trend?: number;
  icon: any;
  iconBg: string;
}) => (
  <Card className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow">
    <CardContent className="p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 font-medium mb-2">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900">{value}</h3>
          {trend !== undefined && (
            <div className={`flex items-center mt-2 text-sm ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              <span className="font-medium">{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div className={`${iconBg} p-3 rounded-xl`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </CardContent>
  </Card>
);