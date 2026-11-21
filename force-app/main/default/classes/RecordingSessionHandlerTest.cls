/**
 * Tests for RecordingSessionTrigger / RecordingSessionHandler.
 * Positive: completed session -> Song "Ready".
 * Negative: other statuses and already-released songs do not change.
 * Bulk: 200 sessions at once.
 */
@IsTest
private class RecordingSessionHandlerTest {

    private static String songStatus(Id songId) {
        return [SELECT Recording_Status__c FROM Song__c WHERE Id = :songId].Recording_Status__c;
    }

    @IsTest
    static void completingSessionMarksSongReady() {
        Song__c song = AmemiTestDataFactory.insertSong('Paper Lantern');
        Recording_Session__c rs = AmemiTestDataFactory.session(song.Id, null);
        insert rs;
        Assert.areEqual('Recording', songStatus(song.Id), 'A Scheduled session must not change the song');

        Test.startTest();
        rs.Session_Status__c = 'Completed';
        update rs;
        Test.stopTest();

        Assert.areEqual('Ready', songStatus(song.Id), 'Completed session should set the song to Ready');
    }

    @IsTest
    static void sessionCreatedAsCompletedMarksSongReady() {
        Song__c song = AmemiTestDataFactory.insertSong('Soft Static');
        Recording_Session__c rs = AmemiTestDataFactory.session(song.Id, null);
        rs.Session_Status__c = 'Completed';

        Test.startTest();
        insert rs;
        Test.stopTest();

        Assert.areEqual('Ready', songStatus(song.Id));
    }

    @IsTest
    static void inProgressSessionDoesNotChangeSong() {
        Song__c song = AmemiTestDataFactory.insertSong('Night Bus');
        Recording_Session__c rs = AmemiTestDataFactory.session(song.Id, null);
        insert rs;

        Test.startTest();
        rs.Session_Status__c = 'In Progress';
        update rs;
        Test.stopTest();

        Assert.areEqual('Recording', songStatus(song.Id), 'Only Completed should move the song');
    }

    @IsTest
    static void releasedSongIsNotMovedBack() {
        Song__c song = AmemiTestDataFactory.insertSong('Old Hit');
        song.Recording_Status__c = 'Released';
        update song;
        Recording_Session__c rs = AmemiTestDataFactory.session(song.Id, null);
        rs.Session_Status__c = 'Completed';

        Test.startTest();
        insert rs;
        Test.stopTest();

        Assert.areEqual('Released', songStatus(song.Id), 'A released song must stay Released');
    }

    @IsTest
    static void bulkCompleteTwoHundredSessions() {
        Account a = AmemiTestDataFactory.artist('Bulk Band', 'bulk@example.com');
        insert a;
        Album__c al = AmemiTestDataFactory.album(a.Id, 'Bulk Album');
        insert al;
        List<Song__c> songs = new List<Song__c>();
        for (Integer i = 0; i < 200; i++) {
            songs.add(AmemiTestDataFactory.song(al.Id, a.Id, 'Track ' + i));
        }
        insert songs;
        List<Recording_Session__c> sessions = new List<Recording_Session__c>();
        for (Song__c s : songs) {
            sessions.add(AmemiTestDataFactory.session(s.Id, null));
        }
        insert sessions;

        Test.startTest();
        for (Recording_Session__c rs : sessions) {
            rs.Session_Status__c = 'Completed';
        }
        update sessions;
        Test.stopTest();

        Assert.areEqual(200, [SELECT COUNT() FROM Song__c WHERE Recording_Status__c = 'Ready']);
    }
}
