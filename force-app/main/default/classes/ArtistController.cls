/**
 * Amemi CRM - server side of the "Artist Booking Finder" LWC (artistFinder).
 *
 * searchArtists:     artists whose name contains the search text (max 10)
 * getArtistBookings: the studio bookings of one artist, soonest first
 *
 * Runs in user mode, so the user's object and field permissions are respected.
 */
public with sharing class ArtistController {

    @TestVisible
    private static final Integer MAX_RESULTS = 10;

    @AuraEnabled(cacheable=true)
    public static List<Account> searchArtists(String searchTerm) {
        if (String.isBlank(searchTerm) || searchTerm.trim().length() < 2) {
            return new List<Account>();
        }
        // Escape % and _ so they are searched as plain text, not as wildcards.
        String cleaned = searchTerm.trim().replace('\\', '\\\\').replace('%', '\\%').replace('_', '\\_');
        String searchKey = '%' + cleaned + '%';
        return [
            SELECT Id, Name, Genre__c, Sub_Genre__c, Artist_Type__c, Status__c
            FROM Account
            WHERE Name LIKE :searchKey
            WITH USER_MODE
            ORDER BY Name
            LIMIT :MAX_RESULTS
        ];
    }

    @AuraEnabled(cacheable=true)
    public static List<Booking__c> getArtistBookings(Id artistId) {
        if (artistId == null) {
            return new List<Booking__c>();
        }
        return [
            SELECT Id, Name, Studio_Date__c, Start_Time__c, End_Time__c,
                   Session_Type__c, Required_Room__c, Booking_Status__c
            FROM Booking__c
            WHERE Artist__c = :artistId
            WITH USER_MODE
            ORDER BY Studio_Date__c ASC, Start_Time__c ASC
        ];
    }
}
