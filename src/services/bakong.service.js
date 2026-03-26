const { BakongKHQR, khqrData, IndividualInfo } = require('bakong-khqr');
const axios = require('axios');

class BakongService {
  generateQR(order) {
    try {
      const amount = parseFloat(order.totalPrice);
      
      const individualInfo = new IndividualInfo();
      
      // 1. Core Identity (Use your .env variables)
      individualInfo.bakongAccountID = process.env.BAKONG_ACCOUNT.trim();
      individualInfo.merchantName = process.env.BAKONG_MERCHANT_NAME;
      individualInfo.merchantCity = process.env.BAKONG_MERCHANT_CITY || "Phnom Penh";
      //individualInfo.currency = khqrData.currency.usd; // 840
      individualInfo.currency = order.currency === 'KHR' ? khqrData.currency.khr : khqrData.currency.usd;
      individualInfo.amount = amount; // Critical for Tag 54

      // 2. Metadata (Forces the QR to become DYNAMIC 010212)
      // Without billNumber, the library defaults to Static (11)
      individualInfo.billNumber = order._id.toString().slice(-10);
      individualInfo.storeLabel = "Mobile App";
      individualInfo.terminalLabel = "Terminal-01";
      
      // 3. Uniqueness (Ensures a new MD5 if the user tries again)
      // individualInfo.timestamp = Math.floor(Date.now() / 1000);
       individualInfo.expirationTimestamp = Date.now() + (10* 60 * 1000); 
    
      const khqr = new BakongKHQR();
      const response = khqr.generateIndividual(individualInfo);

      if (response.status.code === 0) {
        // CHECK YOUR CONSOLE: It should start with 000201010212...
        console.log("✅ DYNAMIC QR:", response.data.qr); 
        return {
          qrString: response.data.qr,
          md5: response.data.md5
        };
      }
      throw new Error(response.status.message);
    } catch (error) {
      throw new Error("QR Logic Fail: " + error.message);
    }
  }

  async verifyTransaction(md5) {
    try {
      // Use your .env URL: https://api-bakong.nbc.org.kh
      const url = `${process.env.BAKONG_API_URL}/v1/check_transaction_by_md5`;
      
      const response = await axios.post(url, { md5: md5 }, {
        headers: { 
          'Authorization': `Bearer ${process.env.BAKONG_API_KEY}`, // Using your BAKONG_API_KEY
          'Content-Type': 'application/json'
        }
      });

      console.log("--- NBC API RESPONSE ---");
      console.log("Response Code:", response.data.responseCode); // 0 = Success
      return response.data; 
    } catch (error) {
      console.error("Bakong Connection Error:", error.message);
      return null;
    }
  }
}

module.exports = new BakongService();