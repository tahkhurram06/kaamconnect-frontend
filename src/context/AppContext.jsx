import { createContext, useContext, useState, useEffect } from "react";
import API from "../services/api.js";
import { dropPushOnLogout } from "../services/push.js";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
export const ROLE_HOME = {
  customer: "/customer",
  worker: "/worker",
  driver: "/driver",
  admin: "/admin/overview",
};

// backend uses underscores for multi-word statuses, frontend expects spaces
const toDisplayStatus = (s) => (s ? s.replace(/_/g, " ") : s);
const toApiStatus = (s) => (s ? s.replace(/ /g, "_") : s);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [db, setDb] = useState({
    bookings: [],
    notifications: [],
    reviews: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = sessionStorage.getItem("kc_token");
    if (token) {
      API.get("/auth/me")
        .then((res) => setUser(res.data.user))
        .catch((err) => {
          // only an actual auth failure (expired/invalid token, blocked
          // account) should log the user out — a network blip or a
          // cold-starting server shouldn't silently delete a valid session
          const status = err.response?.status;
          if (status === 401 || status === 403) {
            sessionStorage.removeItem("kc_token");
          }
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const A = {
    db,
    user,
    loading,

    async login(email, password) {
      try {
        const res = await API.post("/auth/login", { email, password });
        sessionStorage.setItem("kc_token", res.data.token);
        setUser(res.data.user);
        return { ok: true, user: res.data.user };
      } catch (err) {
        return {
          ok: false,
          error: err.response?.data?.message || "Wrong email or password.",
        };
      }
    },

    logout() {
      dropPushOnLogout(); // before the token is cleared
      sessionStorage.removeItem("kc_token");
      setUser(null);
    },

    async deleteAccount(password) {
      await API.delete("/users/me", { data: { password } });
    },

    async forgotPassword(email) {
      await API.post("/auth/forgot-password", { email });
    },

    async resetPassword({ email, token, password }) {
      try {
        await API.post("/auth/reset-password", { email, token, password });
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err.response?.data?.message || "Could not reset password.",
        };
      }
    },

    async signup(data) {
      try {
        const res = await API.post("/auth/signup", data);
        sessionStorage.setItem("kc_token", res.data.token);
        setUser(res.data.user);
        return { ok: true, user: res.data.user };
      } catch (err) {
        return {
          ok: false,
          error: err.response?.data?.message || "Could not create account.",
        };
      }
    },

    async updateUser(id, patch) {
      const res = await API.patch(`/users/${id}`, patch);
      if (id === user?.id) setUser(res.data.user);
      return res.data.user;
    },

    async toggleBlock(id) {
      const res = await API.post(`/users/${id}/block`);
      return res.data.user;
    },

    async addAddress(label, address) {
      const res = await API.post("/users/me/addresses", { label, address });
      setUser((u) => ({
        ...u,
        savedAddresses: [...(u.savedAddresses || []), res.data.address],
      }));
      return res.data.address;
    },

    async removeAddress(aid) {
      await API.delete(`/users/me/addresses/${aid}`);
      setUser((u) => ({
        ...u,
        savedAddresses: u.savedAddresses.filter((a) => a.id !== aid),
      }));
    },

    // ---- bookings ----
    async createBooking(draft) {
      const res = await API.post("/bookings", draft);
      return res.data.booking.id;
    },

    async getMyBookings() {
      const res = await API.get("/bookings/my");
      const bookings = res.data.bookings.map((b) => ({
        ...b,
        status: toDisplayStatus(b.status),
      }));
      setDb((d) => ({ ...d, bookings }));
      return bookings;
    },
    async getMyItems() {
      const res = await API.get("/bookings/my");
      const items = res.data.bookings.flatMap((b) => b.items || []);
      return items;
    },
    async getAvailableBookings() {
      const res = await API.get("/bookings/available");
      return res.data.bookings.map((b) => ({
        ...b,
        status: toDisplayStatus(b.status),
      }));
    },

    async getAllBookings() {
      const res = await API.get("/admin/bookings");
      return res.data.bookings.map((b) => ({
        ...b,
        status: toDisplayStatus(b.status),
      }));
    },

    async setBookingStatus(id, status) {
      const res = await API.patch(`/bookings/${id}/status`, {
        status: toApiStatus(status),
      });
      return res.data.booking;
    },

    async markBookingPaid(id, method) {
      const res = await API.patch(`/bookings/${id}/payment`, { method });
      return res.data.booking;
    },

    async assign(id, workers, driverId) {
      const res = await API.post(`/bookings/${id}/assign`, {
        workerIds: workers,
        driverId,
      });
      return res.data.booking;
    },

    async acceptJob(id) {
      const res = await API.post(`/bookings/${id}/accept`);
      return res.data.booking;
    },

    async rejectJob(id) {
      await API.post(`/bookings/${id}/decline`);
    },

    async dropJob(id) {
      await API.post(`/bookings/${id}/drop`);
    },

    async addReview({ bookingId, toId, stars, comment }) {
      await API.post(`/bookings/${bookingId}/reviews`, {
        toId,
        stars,
        comment,
      });
    },

    // ---- QR items ----
    async updateItem(id, patch) {
      const res = await API.patch(`/items/${id}`, patch);
      return res.data.item;
    },

    async reportDamage(id, data) {
      const res = await API.post(`/items/${id}/damage`, data);
      return res.data.item;
    },

    // ---- verification ----
    async submitVerification(userId, data) {
      const res = await API.post("/verification", data);
      if (userId === user?.id) {
        setUser((u) => ({ ...u, verification: res.data.verification }));
      }
      return res.data.verification;
    },

    async reviewVerification(userId, approve, reason) {
      const res = await API.post(`/verification/${userId}/review`, {
        approve,
        note: reason,
      });
      return res.data.verification;
    },
    async getMyNotifications() {
      const res = await API.get("/users/me/notifications");
      return res.data.notifications;
    },
    async getMyComplaints() {
      const res = await API.get("/support/complaints/mine");
      return res.data.complaints;
    },
    // ---- support ----
    async addComplaint(c) {
      const res = await API.post("/support/complaints", c);
      return res.data.complaint;
    },
    async getBookingById(id) {
      const res = await API.get(`/bookings/${id}`);
      return {
        ...res.data.booking,
        status: toDisplayStatus(res.data.booking.status),
      };
    },
    async updateComplaint(id, status) {
      const res = await API.patch(`/support/complaints/${id}`, {
        status: toApiStatus(status),
      });
      return res.data.complaint;
    },

    async addMessage(m) {
      const res = await API.post("/support/contact", m);
      return res.data.data;
    },

    // ---- notifications ----
    async markRead(id) {
      await API.patch(`/admin/notifications/${id}`);
    },

    async markAllRead() {
      await API.post("/admin/notifications/read-all");
    },

    async broadcast(role, title, body) {
      await API.post("/admin/notifications/broadcast", {
        role: role === "all" ? undefined : role,
        title,
        body,
      });
    },

    // ---- admin config ----
    async updateService(id, patch) {
      const res = await API.patch(`/admin/services/${id}`, patch);
      return res.data.service;
    },
    async addTransport(id, vehicle) {
      const res = await API.patch(`/bookings/${id}/transport`, { vehicle });
      return res.data.booking;
    },

    async rescheduleBooking(id, date, time) {
      const res = await API.patch(`/bookings/${id}/reschedule`, { date, time });
      return res.data.booking;
    },

    // extra charges: the driver/crew ask, the customer approves or declines
    async requestExtraCharge(id, amount, reason) {
      await API.post(`/bookings/${id}/extra-charges`, { amount, reason });
    },

    async respondExtraCharge(id, chargeId, decision) {
      await API.patch(`/bookings/${id}/extra-charges/${chargeId}`, { decision });
    },

    async updateDriverLocation(id, lat, lng) {
      const res = await API.patch(`/bookings/${id}/location`, { lat, lng });
      return res.data.booking;
    },

    async getMyPartnerBookings() {
      const res = await API.get("/bookings/mine-as-partner");
      return res.data.bookings.map((b) => ({
        ...b,
        status: toDisplayStatus(b.status),
      }));
    },

    async getUsersByRole(role) {
      const res = await API.get("/admin/users-by-role", { params: { role } });
      return res.data.users;
    },
    async getAllUsers() {
      const res = await API.get("/admin/users");
      return res.data.users;
    },
    async getAllVerifications() {
      const res = await API.get("/admin/verifications");
      return res.data.verifications;
    },
    async getAllComplaints() {
      const res = await API.get("/admin/complaints");
      return res.data.complaints;
    },
    async getAllMessages() {
      const res = await API.get("/admin/messages");
      return res.data.messages;
    },
    async getDamagedItems() {
      const res = await API.get("/items/damage");
      return res.data.items;
    },
    async updateSettings(patch) {
      const res = await API.patch("/admin/settings", patch);
      return res.data.settings;
    },
    async getSettings() {
      const res = await API.get("/public/settings");
      return res.data.settings;
    },
    async getServices() {
      // services are public info needed to show pricing, no auth required for GET here
      // but our current route requires login; for now fetch via an authed call if logged in,
      // otherwise fall back to a safe default list so the public page doesn't crash
      try {
        const res = await API.get("/public/services");
        return res.data.services;
      } catch {
        return [];
      }
    },
    // admin's Services & Pricing screen needs disabled services too, or a
    // disabled service could never be found again to re-enable it
    async getAllServicesAdmin() {
      const res = await API.get("/admin/services");
      return res.data.services;
    },
    clearLocalData() {
      // the only things actually kept in this browser now that bookings and
      // accounts live on the server: this user's saved draft and inventory list
      if (user) {
        localStorage.removeItem("kc_draft_" + user.id);
        localStorage.removeItem("kc_planner_items_" + user.id);
      }
      dropPushOnLogout();
      sessionStorage.removeItem("kc_token");
      window.location.href = "/";
    },
  };

  return <Ctx.Provider value={A}>{children}</Ctx.Provider>;
}
