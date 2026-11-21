/**
 * Amemi CRM - Recording Session trigger logic.
 *
 * When a session is created as Completed, or its status changes to Completed,
 * the related Song's Recording Status is set to "Ready".
 * Songs that are already Ready, Recorded or Released are left alone, so a late
 * session never moves a released song backwards.
 *
 * Bulk-safe: one SOQL query and one DML statement no matter how many records.
 */
public with sharing class RecordingSessionHandler {

    public static final String SESSION_COMPLETED = 'Completed';
    public static final String SONG_READY = 'Ready';
    private static final Set<String> SONG_STATUSES_TO_UPDATE = new Set<String>{ 'Draft', 'Recording' };

    public static void markSongsReady(List<Recording_Session__c> sessions, Map<Id, Recording_Session__c> oldMap) {
        Set<Id> songIds = new Set<Id>();
        for (Recording_Session__c session : sessions) {
            Recording_Session__c oldSession = (oldMap == null) ? null : oldMap.get(session.Id);
            Boolean isCompletedNow = session.Session_Status__c == SESSION_COMPLETED;
            Boolean wasCompleted = oldSession != null && oldSession.Session_Status__c == SESSION_COMPLETED;
            if (isCompletedNow && !wasCompleted && session.Song__c != null) {
                songIds.add(session.Song__c);
            }
        }
        if (songIds.isEmpty()) {
            return;
        }

        List<Song__c> songsToUpdate = new List<Song__c>();
        for (Song__c song : [
            SELECT Id, Recording_Status__c
            FROM Song__c
            WHERE Id IN :songIds AND Recording_Status__c IN :SONG_STATUSES_TO_UPDATE
        ]) {
            song.Recording_Status__c = SONG_READY;
            songsToUpdate.add(song);
        }
        if (!songsToUpdate.isEmpty()) {
            update songsToUpdate;
        }
    }
}
