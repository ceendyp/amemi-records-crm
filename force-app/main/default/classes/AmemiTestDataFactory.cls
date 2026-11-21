/**
 * Amemi CRM - builds fictional records for Apex tests.
 * Every value is made up; nothing here is real data.
 */
@IsTest
public class AmemiTestDataFactory {

    public static Account artist(String name, String email) {
        return new Account(Name = name, Email__c = email, Artist_Type__c = 'Solo', Genre__c = 'Indie');
    }

    public static Album__c album(Id artistId, String name) {
        return new Album__c(Name = name, Artist__c = artistId, Status__c = 'Recording');
    }

    public static Song__c song(Id albumId, Id artistId, String name) {
        return new Song__c(Name = name, Album__c = albumId, Artist__c = artistId, Recording_Status__c = 'Recording');
    }

    public static Booking__c booking(Id artistId, Date studioDate, Integer startHour, Integer endHour, String room) {
        return new Booking__c(
            Artist__c = artistId,
            Studio_Date__c = studioDate,
            Start_Time__c = Time.newInstance(startHour, 0, 0, 0),
            End_Time__c = Time.newInstance(endHour, 0, 0, 0),
            Session_Type__c = room == 'Control Room A' ? 'Mixing' : 'Recording',
            Required_Room__c = room
        );
    }

    public static Recording_Session__c session(Id songId, Id bookingId) {
        return new Recording_Session__c(
            Song__c = songId,
            Booking__c = bookingId,
            Session_Date__c = Date.today().addDays(1),
            Session_Duration__c = 2
        );
    }

    /** Artist + Album + one Song, inserted. Returns the Song. */
    public static Song__c insertSong(String songName) {
        Account a = artist('Test Artist ' + songName, 'artist@example.com');
        insert a;
        Album__c al = album(a.Id, 'Test Album ' + songName);
        insert al;
        Song__c s = song(al.Id, a.Id, songName);
        insert s;
        return s;
    }
}
