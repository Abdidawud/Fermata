import axios from "axios";

// Create axios instance with base URL
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

// Add a request interceptor
api.interceptors.request.use(
  (config) => {
    // You can modify the request config here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // If the error is due to an expired token and we haven't tried to refresh it yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Try to refresh the token
        await api.post("/auth/refresh-token", {}, { withCredentials: true });

        // Retry the original request
        return api(originalRequest);
      } catch (refreshError) {
        // If refreshing the token fails, redirect to login
        if (typeof window !== "undefined") {
          // window.location.href = "/auth/login";
          return null;
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// API service functions
export const authService = {
  login: async (email: string, password: string) => {
    // For demo purposes, mock the login response
    // In a real app, you would use the API call below
    const response = await api.post("/auth/login", { email, password });

    return response.data;
    // Mock response
    // return {
    //   status: "success",
    //   data: {
    //     user: {
    //       id: "user123",
    //       name: "Demo User",
    //       email: email,
    //       role: email.includes("admin") ? "ADMIN" : email.includes("driver") ? "DRIVER" : "PASSENGER",
    //       profilePicture: null,
    //     },
    //     token: "mock-jwt-token",
    //   },
    // }
  },

  register: async (userData: any) => {
    // For demo purposes, mock the register response
    // In a real app, you would use the API call below
    const response = await api.post("/auth/register", userData);

    return response.data;

    // Mock response
    // return {
    //   status: "success",
    //   data: {
    //     user: {
    //       id: "user123",
    //       name: userData.name,
    //       email: userData.email,
    //       role: userData.role,
    //       profilePicture: null,
    //     },
    //   },
    // };
  },

  logout: async () => {
    // For demo purposes, mock the logout response
    // In a real app, you would use the API call below
    const response = await api.post("/auth/logout");

    return response.data;

    // Mock response
    // return {
    //   status: "success",
    //   data: {
    //     message: "Logged out successfully",
    //   },
    // };
  },

  refreshToken: async () => {
    // For demo purposes, mock the refresh token response
    // In a real app, you would use the API call below
    const response = await api.post("/auth/refresh-token");

    return response.data;

    // Mock response
    // return {
    //   status: "success",
    //   data: {
    //     token: "mock-refreshed-jwt-token",
    //   },
    // };
  },

  getCurrentUser: async () => {
    // For demo purposes, mock the current user response
    // In a real app, you would use the API call below
    // const response = await api.get("/auth/me")

    // Check if we have a stored user in localStorage
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("fermata_user");
      if (storedUser) {
        return {
          status: "success",
          data: {
            user: JSON.parse(storedUser),
          },
        };
      }
    }

    // Mock response for demo
    return {
      status: "error",
      message: "Not authenticated",
    };
  },
};

export const stationService = {
  getAllStations: async (params?: any) => {
    // For demo purposes, mock the stations response
    // In a real app, you would use the API call below
    const response = await api.get("/stations", { params });

    return response.data;

    // Mock response
    // return {
    //   status: "success",
    //   data: {
    //     stations: [
    //       {
    //         id: "station1",
    //         name: "Central Station",
    //         latitude: 9.0222,
    //         longitude: 38.7468,
    //         address: "Main Street, Addis Ababa",
    //         isActive: true,
    //       },
    //       {
    //         id: "station2",
    //         name: "North Terminal",
    //         latitude: 9.0322,
    //         longitude: 38.7568,
    //         address: "North Road, Addis Ababa",
    //         isActive: true,
    //       },
    //       {
    //         id: "station3",
    //         name: "South Terminal",
    //         latitude: 9.0122,
    //         longitude: 38.7368,
    //         address: "South Avenue, Addis Ababa",
    //         isActive: true,
    //       },
    //     ],
    //   },
    // };
  },

  getStationById: async (id: string) => {
    // For demo purposes, mock the station response
    // In a real app, you would use the API call below
    const response = await api.get(`/stations/${id}`);

    return response.data;

    // Mock response
    // const stations = {
    //   station1: {
    //     id: "station1",
    //     name: "Central Station",
    //     latitude: 9.0222,
    //     longitude: 38.7468,
    //     address: "Main Street, Addis Ababa",
    //     isActive: true,
    //   },
    //   station2: {
    //     id: "station2",
    //     name: "North Terminal",
    //     latitude: 9.0322,
    //     longitude: 38.7568,
    //     address: "North Road, Addis Ababa",
    //     isActive: true,
    //   },
    //   station3: {
    //     id: "station3",
    //     name: "South Terminal",
    //     latitude: 9.0122,
    //     longitude: 38.7368,
    //     address: "South Avenue, Addis Ababa",
    //     isActive: true,
    //   },
    // };

    // return {
    //   status: "success",
    //   data: {
    //     station: stations[id] || stations["station1"],
    //   },
    // };
  },
};

export const tripService = {
  getAllTrips: async (params?: any) => {
    // For demo purposes, mock the trips response
    // In a real app, you would use the API call below
    const response = await api.get("/trips", { params });

    return response.data;

    // Mock response
    // return {
    //   status: "success",
    //   data: {
    //     trips: [
    //       {
    //         id: "trip1",
    //         route: {
    //           id: "route1",
    //           name: "Central to North",
    //           startStationId: "station1",
    //           endStationId: "station2",
    //           startStation: {
    //             id: "station1",
    //             name: "Central Station",
    //           },
    //           endStation: {
    //             id: "station2",
    //             name: "North Terminal",
    //           },
    //         },
    //         departureTime: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
    //         arrivalTime: new Date(Date.now() + 5400000).toISOString(), // 1.5 hours from now
    //         status: "SCHEDULED",
    //         fare: 15.0,
    //         availableSeats: 25,
    //         vehicle: {
    //           id: "vehicle1",
    //           type: "Bus",
    //           plateNumber: "ABC-1234",
    //           capacity: 30,
    //         },
    //         bookings: [],
    //       },
    //       {
    //         id: "trip2",
    //         route: {
    //           id: "route2",
    //           name: "Central to South",
    //           startStationId: "station1",
    //           endStationId: "station3",
    //           startStation: {
    //             id: "station1",
    //             name: "Central Station",
    //           },
    //           endStation: {
    //             id: "station3",
    //             name: "South Terminal",
    //           },
    //         },
    //         departureTime: new Date(Date.now() + 7200000).toISOString(), // 2 hours from now
    //         arrivalTime: new Date(Date.now() + 9000000).toISOString(), // 2.5 hours from now
    //         status: "SCHEDULED",
    //         fare: 12.5,
    //         availableSeats: 18,
    //         vehicle: {
    //           id: "vehicle2",
    //           type: "Minibus",
    //           plateNumber: "XYZ-5678",
    //           capacity: 20,
    //         },
    //         bookings: [],
    //       },
    //     ],
    //   },
    // };
  },

  getTripById: async (id: string) => {
    // For demo purposes, mock the trip response
    // In a real app, you would use the API call below
    const response = await api.get(`/trips/${id}`);

    return response.data;

    // Mock response
    // const trips = {
    //   trip1: {
    //     id: "trip1",
    //     route: {
    //       id: "route1",
    //       name: "Central to North",
    //       startStationId: "station1",
    //       endStationId: "station2",
    //       startStation: {
    //         id: "station1",
    //         name: "Central Station",
    //       },
    //       endStation: {
    //         id: "station2",
    //         name: "North Terminal",
    //       },
    //     },
    //     departureTime: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
    //     arrivalTime: new Date(Date.now() + 5400000).toISOString(), // 1.5 hours from now
    //     status: "SCHEDULED",
    //     fare: 15.0,
    //     availableSeats: 25,
    //     vehicle: {
    //       id: "vehicle1",
    //       type: "Bus",
    //       plateNumber: "ABC-1234",
    //       capacity: 30,
    //     },
    //     bookings: [],
    //   },
    //   trip2: {
    //     id: "trip2",
    //     route: {
    //       id: "route2",
    //       name: "Central to South",
    //       startStationId: "station1",
    //       endStationId: "station3",
    //       startStation: {
    //         id: "station1",
    //         name: "Central Station",
    //       },
    //       endStation: {
    //         id: "station3",
    //         name: "South Terminal",
    //       },
    //     },
    //     departureTime: new Date(Date.now() + 7200000).toISOString(), // 2 hours from now
    //     arrivalTime: new Date(Date.now() + 9000000).toISOString(), // 2.5 hours from now
    //     status: "SCHEDULED",
    //     fare: 12.5,
    //     availableSeats: 18,
    //     vehicle: {
    //       id: "vehicle2",
    //       type: "Minibus",
    //       plateNumber: "XYZ-5678",
    //       capacity: 20,
    //     },
    //     bookings: [],
    //   },
    // };

    // return {
    //   status: "success",
    //   data: {
    //     trip: trips[id] || trips["trip1"],
    //   },
    // };
  },

  updateTripStatus: async (
    id: string,
    status: string,
    locationData?: { currentLatitude: number; currentLongitude: number }
  ) => {
    // For demo purposes, mock the update response
    // In a real app, you would use the API call below
    const response = await api.put(`/trips/${id}`, { status, ...locationData });

    return response.data;

    // Mock response
    // return {
    //   status: "success",
    //   data: {
    //     trip: {
    //       id,
    //       status,
    //       ...(locationData
    //         ? {
    //             currentLatitude: locationData.currentLatitude,
    //             currentLongitude: locationData.currentLongitude,
    //           }
    //         : {}),
    //     },
    //   },
    // };
  },
};

export const bookingService = {
  getAllBookings: async (params?: any) => {
    // For demo purposes, mock the bookings response
    // In a real app, you would use the API call below
    const response = await api.get("/bookings", { params });

    return response.data;

    // Mock response
    // return {
    //   status: "success",
    //   data: {
    //     bookings: [
    //       {
    //         id: "booking1",
    //         userId: "user123",
    //         tripId: "trip1",
    //         seatNumber: 5,
    //         status: "CONFIRMED",
    //         fare: 15.0,
    //         createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    //         trip: {
    //           id: "trip1",
    //           route: {
    //             name: "Central to North",
    //             startStation: { name: "Central Station" },
    //             endStation: { name: "North Terminal" },
    //           },
    //           departureTime: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
    //           arrivalTime: new Date(Date.now() + 5400000).toISOString(), // 1.5 hours from now
    //           fare: 15.0,
    //           vehicle: { type: "Bus", plateNumber: "ABC-1234" },
    //         },
    //         pickupStation: { id: "station1", name: "Central Station" },
    //         dropoffStation: { id: "station2", name: "North Terminal" },
    //       },
    //     ],
    //   },
    // };
  },

  getBookingById: async (id: string) => {
    // For demo purposes, mock the booking response
    // In a real app, you would use the API call below
    const response = await api.get(`/bookings/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("fermata_access_token")}`,
      },
    });

    return response.data;
    // Mock response
    // return {
    //   status: "success",
    //   data: {
    //     booking: {
    //       id,
    //       userId: "user123",
    //       tripId: "trip1",
    //       seatNumber: 5,
    //       status: "CONFIRMED",
    //       fare: 15.0,
    //       createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    //       trip: {
    //         id: "trip1",
    //         route: {
    //           name: "Central to North",
    //           startStation: { name: "Central Station" },
    //           endStation: { name: "North Terminal" },
    //         },
    //         departureTime: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
    //         arrivalTime: new Date(Date.now() + 5400000).toISOString(), // 1.5 hours from now
    //         fare: 15.0,
    //         vehicle: { type: "Bus", plateNumber: "ABC-1234" },
    //       },
    //       pickupStation: { id: "station1", name: "Central Station" },
    //       dropoffStation: { id: "station2", name: "North Terminal" },
    //     },
    //   },
    // };
  },

  createBooking: async (bookingData: any) => {
    // For demo purposes, mock the create booking response
    // In a real app, you would use the API call below
    const response = await api.post("/bookings", bookingData);
    return response.data;

    // Mock response
    return {
      status: "success",
      data: {
        booking: {
          id: "booking" + Math.floor(Math.random() * 1000),
          ...bookingData,
          userId: "user123",
          status: "CONFIRMED",
          createdAt: new Date().toISOString(),
        },
      },
    };
  },

  cancelBooking: async (id: string) => {
    // For demo purposes, mock the cancel booking response
    // In a real app, you would use the API call below
    const response = await api.put(`/bookings/${id}/cancel`);

    return response.data;

    // Mock response
    // return {
    //   status: "success",
    //   data: {
    //     booking: {
    //       id,
    //       status: "CANCELLED",
    //       cancelledAt: new Date().toISOString(),
    //     },
    //   },
    // };
  },
};

export const paymentService = {
  processPayment: async (paymentData: any) => {
    // For demo purposes, mock the payment response
    // In a real app, you would use the API call below
    const response = await api.post("/payments", paymentData);

    return response.data;

    // Mock response
    return {
      status: "success",
      data: {
        payment: {
          id: "payment" + Math.floor(Math.random() * 1000),
          ...paymentData,
          status: "COMPLETED",
          transactionId: "tx" + Math.floor(Math.random() * 1000000),
          createdAt: new Date().toISOString(),
        },
      },
    };
  },

  getPaymentById: async (id: string) => {
    // For demo purposes, mock the payment response
    // In a real app, you would use the API call below
    const response = await api.get(`/payments/${id}`);

    return response.data;

    // Mock response
    return {
      status: "success",
      data: {
        payment: {
          id,
          bookingId: "booking1",
          amount: 15.0,
          status: "COMPLETED",
          paymentMethod: "CREDIT_CARD",
          transactionId: "tx" + Math.floor(Math.random() * 1000000),
          createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        },
      },
    };
  },
};

export const feedbackService = {
  submitFeedback: async (feedbackData: any) => {
    // For demo purposes, mock the feedback response
    // In a real app, you would use the API call below
    const response = await api.post("/feedback", feedbackData);

    return response.data;

    // Mock response
    return {
      status: "success",
      data: {
        feedback: {
          id: "feedback" + Math.floor(Math.random() * 1000),
          ...feedbackData,
          createdAt: new Date().toISOString(),
        },
      },
    };
  },
};

export const adminService = {
  getStats: async () => {
    // For demo purposes, mock the stats response
    // In a real app, you would use the API call below
    const response = await api.get("/admin/dashboard", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("fermata_access_token")}`,
      },
    });

    return response.data;

    // Mock response
    return {
      status: "success",
      data: {
        stats: {
          totalUsers: 1250,
          totalDrivers: 85,
          totalStations: 32,
          totalTrips: 4567,
          totalBookings: 12450,
          totalRevenue: 187650.75,
        },
        recentActivity: [
          {
            id: "activity1",
            type: "booking",
            user: "John Doe",
            details: "Booked a trip from Central Station to North Terminal",
            status: "CONFIRMED",
            timestamp: new Date(Date.now() - 1800000).toISOString(), // 30 minutes ago
          },
          {
            id: "activity2",
            type: "trip",
            user: "Driver Smith",
            details: "Started trip from Central Station to South Terminal",
            status: "IN_PROGRESS",
            timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
          },
          {
            id: "activity3",
            type: "user",
            user: "Jane Wilson",
            details: "Registered as a new passenger",
            status: "ACTIVE",
            timestamp: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
          },
        ],
      },
    };
  },

  getUserAnalytics: async (params?: any) => {
    // For demo purposes, mock the user analytics response
    // In a real app, you would use the API call below
    const response = await api.get("/admin/analytics/users", { params });

    return response.data;

    // Mock response
    return {
      status: "success",
      data: {
        newUsers30d: 245,
        activeUsers: 876,
        growthRate: 12.5,
        usersByRole: {
          PASSENGER: 1100,
          DRIVER: 85,
          ADMIN: 15,
        },
      },
    };
  },

  getTripAnalytics: async (params?: any) => {
    // For demo purposes, mock the trip analytics response
    // In a real app, you would use the API call below
    const response = await api.get("/admin/analytics/trips", { params });

    return response.data;

    // Mock response with revenue data if requested
    // const includeRevenue = params?.includeRevenue;

    // const baseData = {
    //   tripsToday: 87,
    //   completedTrips: 3245,
    //   avgOccupancy: 78.5,
    //   tripsByStatus: {
    //     SCHEDULED: 125,
    //     IN_PROGRESS: 42,
    //     COMPLETED: 3245,
    //     CANCELLED: 155,
    //   },
    // };

    // if (includeRevenue) {
    //   return {
    //     status: "success",
    //     data: {
    //       ...baseData,
    //       revenueToday: 1250.75,
    //       revenueThisWeek: 8750.5,
    //       revenueThisMonth: 32450.25,
    //     },
    //   };
    // }

    // return {
    //   status: "success",
    //   data: baseData,
    // };
  },
};
