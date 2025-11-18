package application.dev.interfaces;

import java.text.DateFormat;
import java.text.SimpleDateFormat;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Calendar;
import java.util.Date;

public interface IDataUtil {

    default Date getDate() {
        Calendar date = Calendar.getInstance();
        return date.getTime();
    }

    default int getHour() {
        Calendar date = Calendar.getInstance();
        return date.get(Calendar.HOUR_OF_DAY);
    }

    default int getDay() {
        Calendar date = Calendar.getInstance();
        return date.get(Calendar.DAY_OF_MONTH);
    }

    default int getDayOfYear() {
        Calendar date = Calendar.getInstance();
        return date.get(Calendar.DAY_OF_YEAR);
    }

    default int getMount() {
        Calendar date = Calendar.getInstance();
        return date.get(Calendar.MONTH);
    }

    default String mesDuasCasas() {
        switch (getMount()) {
            case 0:
                return "01";
            case 1:
                return "02";
            case 2:
                return "03";
            case 3:
                return "04";
            case 4:
                return "05";
            case 5:
                return "06";
            case 6:
                return "07";
            case 7:
                return "08";
            case 8:
                return "09";
            case 9:
                return "10";
            case 10:
                return "11";
            case 11:
                return "12";
            default:
                return "01";
        }
    }


    default String paraString(Date data) {
        SimpleDateFormat formatter = new SimpleDateFormat("dd-MM-yyyy");
        return formatter.format(data);
    }

    default Calendar toCalendar(Date date){
        Calendar cal = Calendar.getInstance();
        cal.setTime(date);
        return cal;
    }

    default Date paraData(String d) {
        try {
            String x = d.substring(0, 10);
            DateFormat df = new SimpleDateFormat("yyyy-MM-dd");
            return df.parse(x);
        }catch (Exception e) {
            return null;
        }
    }

    default String paraData(LocalDateTime d) {
        try {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
            return d.format(formatter);
        } catch (Exception e) {
            return null;
        }
    }

    default int getYear() {
        Calendar date = Calendar.getInstance();
        return date.get(Calendar.YEAR);
    }

    default java.sql.Date proximoVale() {
        Calendar date = Calendar.getInstance();
        date.add(Calendar.MONTH, 1);
        date.set(date.get(Calendar.YEAR), date.get(Calendar.MONTH), 7);

        DateFormat df = new SimpleDateFormat("yyyy-MM-dd");
        java.sql.Date dSqt = new java.sql.Date(date.getTime().getTime());
        df.format(dSqt);

        return dSqt;
    }

    default Date pegarDataDepoisDe(int dias) {
        Calendar date = Calendar.getInstance();
        date.add(Calendar.DAY_OF_YEAR, dias);
        return date.getTime();
    }

    default Date pegarDataDepoisDe(Calendar d ,int dias) {
        d = Calendar.getInstance();
        d.add(Calendar.DAY_OF_YEAR, dias);
        return d.getTime();
    }

    default Date subtrairDataDe(int dias) {
        Calendar date = Calendar.getInstance();
        date.add(Calendar.DAY_OF_YEAR, (-dias));
        return date.getTime();
    }

    default java.sql.Date toSqlDate(Date data) {
        DateFormat df = new SimpleDateFormat("yyyy-MM-dd");
        java.sql.Date dSqt = new java.sql.Date(data.getTime());
        df.format(dSqt);

        return dSqt;
    }

    default java.sql.Date dataPadrao() {
        DateFormat df = new SimpleDateFormat("yyyy-MM-dd");
        java.sql.Date dSqt = new java.sql.Date(0);
        df.format(dSqt);

        return dSqt;
    }

    default int mandarDateToString(escolhas escolha, String recive) {
        switch (escolha) {
            case YEAR:
                return Integer.parseInt(recive.split("-")[0]);
            case MONTH:
                return Integer.parseInt(recive.split("-")[1]);
            case DAY:
                return Integer.parseInt(recive.split("-")[2]);
            default:
                return 0;
        }
    }

    default LocalDate toLocalDate(Date data) {
        return  data.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();
    }
    default LocalDate toLocalDate(String data) {
        return  paraData(data).toInstant().atZone(ZoneId.systemDefault()).toLocalDate();
    }

    public static enum escolhas {
        YEAR, MONTH, DAY;
    }

    default int diferencaEmDiasDe(Calendar primeiraData, Calendar segundaData) {
        return (primeiraData.DAY_OF_YEAR - segundaData.DAY_OF_YEAR);
    }

    default boolean eDepois(Date primeiraData, Date segundaData) {
        if (primeiraData.after(segundaData)) {
            return true;
        } else {
            return false;
        }
    }
}
