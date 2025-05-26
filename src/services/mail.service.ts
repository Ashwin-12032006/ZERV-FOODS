import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export interface ISendOrderMailPayload {
  name: string;
  email: string;
  phone: string;
  guests: number;
  orderItems: string;
  eventDate: string;
  deliveryType: string;
  address: string;
  notes: string;
  branchId: string;
  branchName: string;
}

export class MailService {
  static async sendOrderMail(payload: ISendOrderMailPayload): Promise<void> {
    try {
      await axios.post(
        `${BASE_URL}/ohana-user-service/email/send-order`,
        payload
      );
    } catch (error) {
      console.error("Error sending order mail:", error);
      throw error;
    }
  }
}