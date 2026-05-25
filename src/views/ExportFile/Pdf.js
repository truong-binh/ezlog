import React from "react";
import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    flexDirection: "row",
    backgroundColor: "white"
  },
  section: {
    margin: 10,
    padding: 10,
    flexGrow: 1,
    textAlign: "center"
  }
});

class Pdf extends React.Component {
  render() {
    return (
      <Document>
        <Page size="A4" style={styles.page}>
          <View style={styles.section}>
            <Text>BAO CAO THONG KE SU DUNG NHIEN LIEU</Text>
          </View>
        </Page>
      </Document>
    );
  }
}

export default Pdf;
