
export interface IDashboardResponse {
    success: boolean,
    message: string,
    data: IDashboard
}

export interface IDashboard {
  users?: {
    usersByRole?: {
      TOTAL?: number;
      RETAILER?: number;
      IMPORTER?: number;
      WHOLESALER?: number;
      MANUFACTURER?: number;
      CUSTOMER?: number;
      SUPERADMIN?: number;
    };
    recentWeekRetailerCount?: number;
    previousWeekRetailerCount?: number;
    retailerComparison?: string;
  };

  orders?: {
    totalOrderCount?: number;
    todayRevenue?: number;
    totalPendingOrderCount?: number;
    totalCompletedOrderCount?: number;
    totalCancelledOrderCount?: number;

    thisWeekOrderCount?: number;
    thisWeekRevenue?: number;
    thisWeekPendingOrderCount?: number;
    thisWeekCompletedOrderCount?: number;
    thisWeekCancelledOrderCount?: number;

    previousWeekOrderCount?: number;
    previousWeekPendingOrderCount?: number;
    previousWeekCompletedOrderCount?: number;
    previousWeekCancelledOrderCount?: number;

    totalOrderComparison?: string;
    totalPendingComparison?: string;
    totalCompletedOrderComparison?: string;
    cancelledOrderComparison?: string;

    thisMonthOrderCount?: number;
    thisMonthPendingOrderCount?: number;
    thisMonthCompletedOrderCount?: number;
    thisMonthCancelledOrderCount?: number;

    myOrderCount?: number;
    myrevenue?: number;
    myOrderPendingOrderCount?: number;
    myOrderCompletedOrderCount?: number;
    myOrderCancelledOrderCount?: number;
  };
}

export interface IDashboardUser {
    usersByRole: {
        TOTAL: number,
        RETAILER: number,
        MANUFACTURER: number,
        CUSTOMER: number,
        WHOLESALER: number,
        SUPERADMIN: number
    },
    recentWeekRetailerCount: number,
    previousWeekRetailerCount: number,
    retailerComparison: string
}

export interface IOrderDashboard{
    todayOrderCount: number,
    todayRevenue: number,
    todayPendingOrderCount: number,
    todayCompletedOrderCount: number,
    todayCancelledOrderCount: number,
    thisWeekOrderCount: number,
    thisWeekRevenue: number,
    thisWeekPendingOrderCount: number,
    thisWeekCompletedOrderCount: number,
    thisWeekCancelledOrderCount: number,
    previousWeekOrderCount: number,
    previousWeekRevenue: number,
    previousWeekPendingOrderCount: number,
    previousWeekCompletedOrderCount: number,
    previousWeekCancelledOrderCount: number,
    orderComparison: string
    pendingOrderComparison: string
    completedOrderComparison: string
    cancelledOrderComparison: string,
    todayOrderAmount: number,
    thisWeekOrderAmount: number,
    previousWeekOrderAmount: number,

    // Returned by the current /dashboard API
    totalOrderComparison?: string,
    totalPendingComparison?: string,
    totalCompletedOrderComparison?: string,
    thisMonthOrderCount?: number,
    thisMonthPendingOrderCount?: number,
    thisMonthCompletedOrderCount?: number,
    thisMonthCancelledOrderCount?: number,

    // Orders of the logged-in vendor's organization
    myOrderCount?: number,
    myrevenue?: number,
    myOrderPendingOrderCount?: number,
    myOrderCompletedOrderCount?: number,
    myOrderCancelledOrderCount?: number
}
